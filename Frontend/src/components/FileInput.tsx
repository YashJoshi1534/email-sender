import { UploadCloud, CheckCircle, FileText } from "lucide-react";

const FileInput = ({ label, accept, onChange, file }: any) => {
  return (
    <div className="w-full group">
      <label className="block text-sm font-bold text-slate-700 mb-3 ml-1">
        {label}
      </label>
      <div className={`relative border-2 border-dashed rounded-3xl p-6 transition-all duration-300 flex flex-col items-center justify-center cursor-pointer 
        ${file 
          ? 'border-emerald-400 bg-emerald-50/50 shadow-inner' 
          : 'border-slate-200 bg-slate-50 group-hover:border-blue-400 group-hover:bg-white group-hover:shadow-xl group-hover:shadow-blue-50'
        }`}>
        
        <input
          type="file"
          accept={accept}
          onChange={(e) => onChange(e.target.files?.[0] || null)}
          className="absolute inset-0 opacity-0 cursor-pointer z-20"
        />
        
        <div className={`mb-3 p-4 rounded-2xl transition-all ${file ? 'bg-emerald-100' : 'bg-white shadow-sm group-hover:bg-blue-50'}`}>
          {file ? (
            <CheckCircle className="text-emerald-600" size={28} />
          ) : (
            <UploadCloud className="text-slate-400 group-hover:text-blue-600" size={28} />
          )}
        </div>

        <p className="text-sm font-bold text-slate-700 text-center px-4 truncate w-full">
          {file ? file.name : "Choose or drag file"}
        </p>
      </div>
    </div>
  );
};

export default FileInput;