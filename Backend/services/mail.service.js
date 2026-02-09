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

        const resumePath = req.files.resume[0].path;
        const coverLetterPath = req.files.coverLetter[0].path;
        const excelPath = req.files.emailList[0].path;
        const subject = req.body.subject || "Job Application";

        console.info(`[FILES RECEIVED] Resume: ${req.files.resume[0].originalname}, CL: ${req.files.coverLetter[0].originalname}`);

        // 2. Parse Excel Email List
        const workbook = XLSX.readFile(excelPath);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const users = XLSX.utils.sheet_to_json(sheet);

        result.total = users.length;
        console.info(`[DATA] Found ${result.total} recipients in Excel.`);

        // 3. Setup Transporter
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        // 4. Iterative Email Dispatch
        for (let i = 0; i < users.length; i++) {
            const user = users[i];
            const recipientEmail = user.email ? user.email.trim() : null;
            
            try {
                if (!recipientEmail) {
                    throw new Error(`Row ${i + 1}: Email address is missing.`);
                }

                const clExt = coverLetterPath.split('.').pop();

                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: recipientEmail,
                    subject,
                    text: `Dear ${user.name || "Hiring Manager"},\n\nPlease find my resume and cover letter attached for your consideration.\n\nBest regards.`,
                    attachments: [
                        { filename: "Resume.pdf", path: resumePath },
                        { filename: `Cover_Letter.${clExt}`, path: coverLetterPath }
                    ]
                });

                result.sent++;
                console.log(`[PROGRESS] (${i + 1}/${result.total}) SENT: ${recipientEmail}`);

                // Detailed Log Entry
                await EmailLog.create({
                    email: recipientEmail,
                    status: "SENT",
                    subject: subject,
                    timestamp: new Date(),
                    metadata: { name: user.name, company: user.company }
                });

                // Anti-spam delay (3 seconds)
                if (i < users.length - 1) {
                    await new Promise(r => setTimeout(r, 3000));
                }

            } catch (err) {
                result.failed++;
                const errorMessage = err.message;
                
                result.failedUsers.push({
                    email: recipientEmail || "UNKNOWN_RECIPIENT",
                    reason: errorMessage,
                    row: i + 1
                });

                console.error(`[ERROR] (${i + 1}/${result.total}) FAILED: ${recipientEmail || "Unknown"}. Reason: ${errorMessage}`);

                await EmailLog.create({
                    email: recipientEmail || "UNKNOWN",
                    status: "FAILED",
                    reason: errorMessage,
                    subject: subject,
                    timestamp: new Date()
                });
            }
        }

        // 5. Final Statistics & Database Sync
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);

        await InternEmail.create({
            subject,
            total: result.total,
            sent: result.sent,
            failed: result.failed,
            failedUsers: result.failedUsers,
            durationSeconds: duration
        });

        await EmailCounter.findOneAndUpdate(
            {},
            {
                total: result.total,
                sent: result.sent,
                failed: result.failed,
                lastRunAt: new Date(),
                lastDuration: `${duration}s`
            },
            { upsert: true }
        );

        console.info(`[CAMPAIGN COMPLETE] Sent: ${result.sent}, Failed: ${result.failed}. Total Time: ${duration}s`);

        return res.json({
            success: true,
            duration: `${duration}s`,
            ...result
        });

    } catch (err) {
        console.error(`[CRITICAL SYSTEM ERROR] ${err.message}`);
        return res.status(500).json({ success: false, error: err.message });
    }
};