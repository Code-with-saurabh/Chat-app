import React, { useEffect, useState } from "react";

const PdfFrame = ({ src, name }) => {
  const [file, setFile] = useState({ url: "", failed: false });

  useEffect(() => {
    let active = true;
    let url = "";

    fetch(src)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the file");
        return response.blob();
      })
      .then((blob) => {
        if (!active) return;
        url = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
        setFile({ url, failed: false });
      })
      .catch(() => active && setFile({ url: "", failed: true }));

    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);

  if (file.failed) return <p className="mediaError">Preview is not available. Use the download button.</p>;
  if (!file.url) return <p>Loading document...</p>;

  return <iframe className="previewFrame" src={file.url} title={name} />;
};

export default PdfFrame;
