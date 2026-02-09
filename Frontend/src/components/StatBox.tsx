import { Users, CheckCircle2, AlertTriangle } from "lucide-react";

const StatBox = ({ title, value, icon, color }: any) => {
  const icons: any = {
    users: <Users size={24}/>,
    check: <CheckCircle2 size={24}/>,
    alert: <AlertTriangle size={24}/>
  };

  // Convert text color to background color for the icon container
  const iconBg = color.replace('text', 'bg').replace('600', '100');

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-6 transition-transform hover:scale-[1.02]">
      <div className={`p-4 rounded-2xl ${iconBg} ${color}`}>
        {icons[icon]}
      </div>
      <div>
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{title}</h3>
        <p className={`text-3xl font-black ${color.includes('blue') ? 'text-slate-900' : color}`}>
          {value}
        </p>
      </div>
    </div>
  );
};

export default StatBox;