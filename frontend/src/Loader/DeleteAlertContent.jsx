const DeleteAlertContent = ({ content, onDelete }) => {
  return (
    <div className="p-6 flex flex-col items-center justify-center text-center min-w-[260px]">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-rose-100 mb-3">
            <svg className="w-7 h-7 text-rose-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z" /></svg>
        </div>
        <p className="text-[16px] font-semibold text-gray-800 mb-2">{content}</p>
        <p className="text-[13px] text-gray-500 mb-6">This action cannot be undone.</p>
        <div className="flex justify-center gap-3 w-full">
            <button
                type="button"
                className="btn-small bg-rose-500 hover:bg-rose-600 text-white px-6 py-2 rounded-md"
                onClick={onDelete}
            >
                Delete
            </button>
        </div>
    </div>
  )
}

export default DeleteAlertContent;