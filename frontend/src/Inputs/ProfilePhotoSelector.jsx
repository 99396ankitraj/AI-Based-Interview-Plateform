import React, { useRef, useState } from 'react';
import { LuUser, LuUpload, LuTrash } from "react-icons/lu";

const ProfilePhotoSelector = ({ image, setImage, preview, setPreview }) => {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setImage(file);

      const preview = URL.createObjectURL(file);
      if (setPreview) {
        setPreview(preview);
      }
      setPreviewUrl(preview);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setPreviewUrl(null);

    if (setPreview) {
      setPreview(null);
    }
  };

  const onChooseFile = () => {
    inputRef.current.click();
  };

  return (
    <div className="flex flex-col items-center mb-4">
      <div className="relative w-20 h-20 rounded-full overflow-hidden border border-gray-300 bg-gray-100 flex items-center justify-center">
        {(previewUrl || preview || image) ? (
          <img
            src={previewUrl || preview}
            alt="Profile Preview"
            className="w-full h-full object-cover"
          />
        ) : (
          <LuUser size={32} className="text-gray-400" />
        )}
      </div>

      <div className="flex items-center gap-2 mt-2">
        <button
          type="button"
          onClick={onChooseFile}
          className="flex items-center gap-1 text-sm text-primary border border-primary px-3 py-1 rounded"
        >
          <LuUpload size={14} />
          Upload
        </button>

        {(image || previewUrl || preview) && (
          <button
            type="button"
            onClick={handleRemoveImage}
            className="flex items-center gap-1 text-sm text-rose-500 border border-rose-500 px-3 py-1 rounded"
          >
            <LuTrash size={14} />
            Remove
          </button>
        )}
      </div>

      <input
        type="file"
        ref={inputRef}
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
      />
    </div>
  );
};

export default ProfilePhotoSelector;
