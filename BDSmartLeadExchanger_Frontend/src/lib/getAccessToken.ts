export const getAccessToken = (): string | undefined => {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("accessToken="));
  if (!match) return undefined;
  return decodeURIComponent(match.slice("accessToken=".length));
};
