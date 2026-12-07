function RiskCard() {
  return (
    <div className="bg-slate-800 rounded-xl p-5">
      <h2 className="text-xl text-white font-semibold mb-4">
        Risk Overview
      </h2>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-300">Low Risk</span>
            <span className="text-green-400">72%</span>
          </div>
          <div className="bg-slate-700 rounded-full h-2">
            <div className="bg-green-500 h-2 w-[72%] rounded-full"></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-300">Medium Risk</span>
            <span className="text-yellow-400">18%</span>
          </div>
          <div className="bg-slate-700 rounded-full h-2">
            <div className="bg-yellow-500 h-2 w-[18%] rounded-full"></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-300">High Risk</span>
            <span className="text-red-400">10%</span>
          </div>
          <div className="bg-slate-700 rounded-full h-2">
            <div className="bg-red-500 h-2 w-[10%] rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiskCard;