import fs from "fs";
import XLSX from "xlsx";
import nodemailer from "nodemailer";
import InternEmail from "../models/internEmail.model.js";
import EmailLog from "../models/emailLog.model.js";
import EmailCounter from "../models/emailCounter.model.js";

export const sendEmails = async (req, res) => {
    const startTime = Date.now();
    const result = {
        total: 0,
        sent: 0,
        failed: 0,
        failedUsers: []
    };

    console.info(`[CAMPAIGN START] Initiated at ${new Date().toISOString()}`);

    try {
        // 1. Validate and extract file info
        if (!req.files || !req.files.resume || !req.files.coverLetter || !req.files.emailList) {
            throw new Error("Missing required file uploads (Resume, Cover Letter, or Email List)");
        }

        // Debug logging
        console.log("Full req.files object:", JSON.stringify(req.files, null, 2));

        const resumePath = req.files.resume[0].path;
        const coverLetterPath = req.files.coverLetter[0].path;
        const excelPath = req.files.emailList[0].path;
        const subject = req.body.subject || "Job Application";

        // Define filenames (Fixing ReferenceError)
        const resumeFilename = req.files.resume[0].originalname;
        const coverLetterFilename = req.files.coverLetter[0].originalname;

        console.info(`[FILES RECEIVED] Resume: ${resumeFilename}, CL: ${coverLetterFilename}`);
        console.info(`[URLS] Resume: ${resumePath}`);
        console.info(`[URLS] Cover Letter: ${coverLetterPath}`);
        console.info(`[URLS] Email List: ${excelPath}`);

        // Helper to fetch file as buffer
        const fetchFileBuffer = async (url) => {
            console.log(`Fetching buffer from: ${url}`);
            const res = await fetch(url);
            if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
            const arrayBuffer = await res.arrayBuffer();
            return Buffer.from(arrayBuffer);
        };

        // 2. Fetch all files from Cloudinary
        console.info(`[DATA] Fetching files from Cloudinary...`);
        const [resumeBuffer, coverLetterBuffer, excelBuffer] = await Promise.all([
            fetchFileBuffer(resumePath),
            fetchFileBuffer(coverLetterPath),
            fetchFileBuffer(excelPath)
        ]);

        // 3. Parse Excel
        const workbook = XLSX.read(excelBuffer, { type: "buffer" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const users = XLSX.utils.sheet_to_json(sheet);

        // --- Pagination Logic ---
        // Get global counter
        let counter = await EmailCounter.findOne({});
        if (!counter) {
            counter = await EmailCounter.create({ total: 0, sent: 0, failed: 0 });
        }

        // Determine start index (offset)
        let startIndex = counter.sent || 0;

        // Safety check: if the stored index is beyond the current file's length, 
        // assume it's a new file/campaign and reset, OR if explicit reset requested.
        if (req.body.reset === "true" || startIndex >= users.length) {
            console.info(`[RESET] Resetting campaign counter from ${startIndex} to 0 (New Campaign or Reset requested).`);
            startIndex = 0;
            await EmailCounter.updateOne({}, { sent: 0, total: 0, failed: 0 });
        }

        // Determine limit
        const limit = req.body.limit ? parseInt(req.body.limit) : users.length; // Default to all if no limit

        // Slice the users array
        const endIndex = Math.min(startIndex + limit, users.length);
        const usersBatch = users.slice(startIndex, endIndex);

        result.total = usersBatch.length; // Reports counts for THIS batch

        console.info(`----------------------------------------------------------------`);
        console.info(`[PAGINATION] Total Recipients in File: ${users.length}`);
        console.info(`[PAGINATION] Starting Index: ${startIndex}`);
        console.info(`[PAGINATION] Limit: ${limit}`);
        console.info(`[PAGINATION] Processing Batch Size: ${result.total}`);
        console.info(`----------------------------------------------------------------`);

        // 3. Setup Transporter
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        // 4. Iterative Email Dispatch
        for (let i = 0; i < usersBatch.length; i++) {
            const user = usersBatch[i];
            const originalIndex = startIndex + i; // Track actual row number
            const recipientEmail = user.email ? user.email.trim() : null;

            try {
                if (!recipientEmail) {
                    throw new Error(`Row ${i + 1}: Email address is missing.`);
                }

                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: recipientEmail,
                    subject,
                    text: `Dear ${user.name || "Hiring Manager"},\n\nPlease find my resume and cover letter attached for your consideration.\n\nBest regards.`,
                    attachments: [
                        { filename: resumeFilename, content: resumeBuffer },
                        { filename: coverLetterFilename, content: coverLetterBuffer }
                    ]
                });

                result.sent++;
                console.log(`[PROGRESS] (${i + 1}/${result.total}) SENT: ${recipientEmail} (Row ${originalIndex + 1})`);

                // Detailed Log Entry
                await EmailLog.create({
                    email: recipientEmail,
                    status: "SENT",
                    subject: subject,
                    reason: "Delivered",
                    timestamp: new Date(),
                    metadata: { name: user.name, company: user.company, originalRow: originalIndex + 1 }
                });

                // Anti-spam delay (3 seconds)
                if (i < usersBatch.length - 1) {
                    await new Promise(r => setTimeout(r, 3000));
                }

            } catch (err) {
                result.failed++;
                const errorMessage = err.message;

                result.failedUsers.push({
                    email: recipientEmail || "UNKNOWN_RECIPIENT",
                    reason: errorMessage,
                    row: originalIndex + 1
                });

                console.error(`[ERROR] (${i + 1}/${result.total}) FAILED: ${recipientEmail || "Unknown"}. Reason: ${errorMessage}`);

                await EmailLog.create({
                    email: recipientEmail || "UNKNOWN",
                    status: "FAILED",
                    reason: errorMessage,
                    subject: subject,
                    timestamp: new Date(),
                    metadata: { originalRow: originalIndex + 1 }
                });
            }
        }

        // 5. Final Statistics & Database Sync
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        const newTotalSent = startIndex + usersBatch.length; // Update global offset

        await InternEmail.create({
            subject,
            total: result.total,
            sent: result.sent,
            failed: result.failed,
            failedUsers: result.failedUsers,
            durationSeconds: duration
        });

        // Update Global Counter to persist progress
        await EmailCounter.findOneAndUpdate(
            {},
            {
                sent: newTotalSent, // This is now the "Offset" for the next run
                lastRunAt: new Date(),
                lastDuration: `${duration}s`
            },
            { upsert: true }
        );

        console.info(`[CAMPAIGN COMPLETE] Sent: ${result.sent}, Failed: ${result.failed}. Next Start Index: ${newTotalSent}`);

        return res.json({
            success: true,
            duration: `${duration}s`,
            ...result,
            nextStartIndex: newTotalSent
        });

    } catch (err) {
        console.error(`[CRITICAL SYSTEM ERROR] ${err.message}`);
        return res.status(500).json({ success: false, error: err.message });
    }
};