export const getStatusBadgeClass = (status: string): string => {
  switch (status.toLowerCase()) {
    case "live":
    case "in_progress":
      return "bg-amber-300 text-black";

    case "completed":
      return "bg-green-300 text-black";

    case "scheduled":
      return "bg-blue-300 text-black";

    case "cancelled":
      return "bg-red-300 text-black";

    case "rescheduled":
      return "bg-purple-300 text-black";

    case "on hold":
      return "bg-orange-300 text-black";

    default:
      return "bg-gray-300 text-black";
  }
};

export const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case "live":
    case "in_progress":
      return "#D97706"; // amber-600

    case "completed":
      return "#16A34A"; // green-600

    case "scheduled":
      return "#2563EB"; // blue-600

    case "cancelled":
      return "#DC2626"; // red-600

    case "rescheduled":
      return "#7C3AED"; // purple-600

    case "on hold":
      return "#EA580C"; // orange-600

    default:
      return "#4B5563"; // gray-600
  }
};
