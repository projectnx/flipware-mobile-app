const StatsCard = ({
  icon: Icon,
  title,
  value,
  iconBg = "bg-blue-100",
  iconColor = "text-blue-600",
}) => {
  return (
    <div
      className="
        bg-gray-50
        rounded-[20px]
        p-4
        min-h-[90px]
        flex
        flex-col
        justify-between
        border border-gray-100
        active:scale-[0.98]
        transition-all
        duration-150
      "
    >
      {/* Top */}
      <div className="flex items-start justify-between">
        <div
          className={`
            h-8
            w-8
            rounded-2xl
            flex
            items-center
            justify-center
            ${iconBg}
          `}
        >
          {Icon && (
            <Icon className={`w-5 h-5 ${iconColor}`} />
          )}
        </div>

        <h2
          className="
            text-[34px]
            font-bold
            text-gray-900
            leading-none
          "
        >
          {value}
        </h2>
      </div>

      {/* Bottom */}
      <div className="mt-4">
        <p
          className="
            text-[13px]
            font-medium
            text-gray-600
            leading-none
          "
        >
          {title}
        </p>
      </div>
    </div>
  );
};

export default StatsCard;