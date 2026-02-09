import React, { forwardRef, useImperativeHandle, useRef } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const RichTextEditor = forwardRef(({ value, onChange }, ref) => {
  const quillRef = useRef(null);

  // expose method to parent
  useImperativeHandle(ref, () => ({
    insertPlaceholder: (text) => {
      const editor = quillRef.current.getEditor();
      const range = editor.getSelection(true);

      if (range) {
        editor.insertText(range.index, text, "user");
        editor.setSelection(range.index + text.length, 0);
      }
    }
  }));

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["link"],
      ["clean"],
    ],
  };

  return (
    <div className="dark:text-white">
      <ReactQuill
        ref={quillRef}
        value={value}
        onChange={onChange}
        modules={modules}
        theme="snow"
        className="quill-editor"
      />
    </div>
  );
});

export default RichTextEditor;
