// Saves text as a file on the user's computer
export const downloadBlobFile = (filename: string, file: Blob) => {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const downloadTextFile = (
  filename: string,
  content: string,
  mimeType: string,
) => downloadBlobFile(filename, new Blob([content], { type: mimeType }));
