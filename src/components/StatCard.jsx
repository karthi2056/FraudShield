function StatCard({ title, value, icon, color }) {
  return (
    <div className="bg-slate-800 p-5 rounded-xl shadow">
      <div className="flex justify-between">
        <p className="text-gray-400">{title}</p>
        <span>{icon}</span>
      </div>

      <h2 className={`text-2xl font-bold mt-3 ${color}`}>
        {value}
      </h2>
    </div>
  );
}

export default StatCard;