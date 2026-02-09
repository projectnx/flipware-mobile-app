const StatsCard = ({ icon: Icon, title, value, bgColor, iconColor }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition-all duration-200">
      <div className="flex items-center gap-4">
        
        {/* Icon Wrapper */}
        <div className={`${bgColor} p-3 rounded-xl flex items-center justify-center`}>
          {Icon && <Icon className={`w-6 h-6 ${iconColor}`} />}
        </div>

        {/* Texts */}
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-2xl font-semibold text-gray-900 leading-tight">{value}</p>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
