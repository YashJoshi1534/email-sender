import { useState } from "react";
import { Send, Mail, CheckCircle2, Loader2, UploadCloud, FileText, FileSpreadsheet, AlertCircle } from "lucide-react";
import FileInput from "../components/FileInput";
import StatBox from "../components/StatBox";
import FailedTable from "../components/FailedTable";
import { sendEmailCampaign } from "../api/mail.api";
import type { CampaignResponse } from "../types/campaign";

const EmailCampaign = () => {
  const [resume, setResume] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState<File | null>(null);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [subject, setSubject] = useState("");
  const [limit, setLimit] = useState(""); // Pagination limit
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CampaignResponse | null>(null);

  const handleSubmit = async () => {
    setError("");
    setResult(null);
    if (!resume || !coverLetter || !excelFile) {
      setError("Please upload all required documents to proceed.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("resume", resume);
      formData.append("coverLetter", coverLetter);
      formData.append("emailList", excelFile);
      formData.append("subject", subject);
      if (limit) formData.append("limit", limit);

      const data = await sendEmailCampaign(formData);
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.error || "Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50 p-6 md:p-12 text-slate-900 font-sans">

      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-xl">
                <Send className="text-white" size={24} />
              </div>
              Email Outreach Campaign
            </h1>
            <p className="text-slate-500 mt-2">Automate your professional job applications with precision.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Inputs */}
          <div className="lg:col-span-8 space-y-6">
            <section className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg border border-slate-200 p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">

              <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <UploadCloud size={18} /> 1. Document Configuration
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FileInput label="Professional Resume" accept=".pdf" onChange={setResume} file={resume} />
                <FileInput label="Cover Letter (PDF/Excel)" accept=".pdf,.xlsx,.xls" onChange={setCoverLetter} file={coverLetter} />
                <div className="md:col-span-2">
                  <FileInput label="Recipient Database" accept=".xlsx" onChange={setExcelFile} file={excelFile} />
                </div>
              </div>
            </section>

            <section className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg border border-slate-200 p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">

              <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Mail size={18} /> 2. Messaging Details
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Email Subject Line</label>
                  <input
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white outline-none transition-all text-slate-900"
                    placeholder="e.g. Application for Software Engineer Role"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Number of Emails to Send (Optional)</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white outline-none transition-all text-slate-900"
                    placeholder="e.g. 50 (Leave empty to send all)"
                    value={limit}
                    onChange={(e) => setLimit(e.target.value)}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Right Side: Summary & Action */}
          <aside className="lg:col-span-4 sticky top-8">
            <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
              <h2 className="text-xl font-bold mb-6 text-slate-800">Campaign Summary</h2>
              <div className="space-y-4 mb-8">
                <SummaryItem icon={<FileText size={18} />} label="Resume" status={!!resume} />
                <SummaryItem icon={<FileText size={18} />} label="Cover Letter" status={!!coverLetter} />
                <SummaryItem icon={<FileSpreadsheet size={18} />} label="Excel List" status={!!excelFile} />
              </div>

              {error && (
                <div className="flex items-start gap-3 p-4 mb-6 bg-rose-50 text-rose-600 rounded-2xl text-sm border border-rose-100 font-medium">
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  {error}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={loading}
                className={`w-full py-5 rounded-2xl font-black text-white transition-all flex items-center justify-center gap-3 shadow-lg ${loading ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 hover:shadow-blue-200 hover:-translate-y-0.5 active:translate-y-0"
                  }`}
              >
                {loading ? <><Loader2 className="animate-spin" size={20} /> Processing...</> : <><Send size={20} /> Launch Campaign</>}
              </button>
            </div>
          </aside>
        </div>

        {/* Results Section */}
        {result && (
          <div className="mt-16 pt-12 border-t border-slate-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
              <CheckCircle2 className="text-emerald-500" size={32} />
              Campaign Performance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <StatBox title="Recipients" value={result.total} icon="users" color="text-blue-600" />
              <StatBox title="Successful" value={result.sent} icon="check" color="text-emerald-600" />
              <StatBox title="Errors" value={result.failed} icon="alert" color="text-rose-600" />
            </div>

            {result.failedUsers.length > 0 && (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-5 bg-slate-50 border-b border-slate-200 font-bold text-slate-700">Detailed Error Log</div>
                <FailedTable users={result.failedUsers} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const SummaryItem = ({ icon, label, status }: { icon: any, label: string, status: boolean }) => (
  <div className="flex items-center justify-between text-sm">
    <div className="flex items-center gap-3 text-slate-600 font-semibold">{icon} {label}</div>
    <div className={`px-4 py-1 rounded-full text-[10px] font-black tracking-widest ${status ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
      {status ? "READY" : "MISSING"}
    </div>
  </div>
);

export default EmailCampaign;