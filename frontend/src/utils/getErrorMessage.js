export function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg)
      .join(", ");
  }

  if (error.code === "ERR_NETWORK") {
    return "Cannot connect to the server. Please try again.";
  }

  return error.message || "Something went wrong.";
}
