
export const formatDate = (value, includeTime = false) => {
  if (!value) return "";

  // Handle date-only values without timezone shifting.
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  let date;

  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;

    date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    ...(includeTime && {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }),
  }).format(date);
};

export const formatMessageDates = (text) => {
  if (!text || typeof text !== "string") return text;

  return text.replace(
    /\b\d{4}-\d{2}-\d{2}\b/g,
    (date) => formatDate(date)
  );
};
