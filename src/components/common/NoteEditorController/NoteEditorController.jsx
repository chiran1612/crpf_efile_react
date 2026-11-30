import { forwardRef, useImperativeHandle, useRef } from "react";
import { Editor } from "@tinymce/tinymce-react";
import "./NoteEditorController.css";
const NoteEditorController = forwardRef(({ value, onChange, variant = "green", height = "calc(100vh - 218px)", disabled = false, isInvalid = false, isRTL = false, }, ref) => {
  const editorRef = useRef(null);
  const selectionBookmark = useRef(null);
  useImperativeHandle(ref, () => ({
    insertHtml: (html) => {
      const editor = editorRef.current;
      if (!editor)
        return;
      editor.focus();
      editor.insertContent(html);
    },
    getSelectedText: () => editorRef.current?.selection.getContent({ format: "text" }).trim() ?? "",
    rememberSelection: () => {
      const editor = editorRef.current; if (editor)
        selectionBookmark.current = editor.selection.getBookmark(2, true);
    },
    insertReference: (id, label) => {
      const editor = editorRef.current;
      if (!editor)
        return false;
      if (selectionBookmark.current)
        editor.selection.moveToBookmark(selectionBookmark.current);
      if (!editor.selection.getContent({ format: "text" }).trim())
        return false;
      const html = editor.selection.getContent({ format: "html" });
      const anchor = editor.dom.create("a", { href: `#file-reference-${id}`, "data-file-reference": id, title: label });
      anchor.innerHTML = html;
      editor.selection.setNode(anchor);
      return true;
    },
    focus: () => {
      editorRef.current?.focus();
    },
    getContent: () => {
      return editorRef.current?.getContent() ?? "";
    },
    setContent: (html) => {
      editorRef.current?.setContent(html || "");
    },
  }), []);
  const editorBackground = variant === "green" ? "#dff5dc" : "#fff5bf";
  return (<div className={[
    "note-editor-controller",
    `note-editor-controller--${variant}`,
    isInvalid ? "note-editor-controller--invalid" : "",
  ]
    .filter(Boolean)
    .join(" ")} data-component="NoteEditorController" data-variant={variant}>
    <Editor licenseKey="gpl" tinymceScriptSrc="/tinymce/tinymce.min.js" onInit={(_, editor) => {
      editorRef.current = editor;
    }} value={value} onEditorChange={(content) => {
      onChange(content);
    }} disabled={disabled} onClick={(_, editor) => {
      const node = editor.selection.getNode().closest("a[data-file-reference]");
      const id = node?.getAttribute("data-file-reference");
      if (id)
        window.dispatchEvent(new CustomEvent("file-note-reference", { detail: id }));
    }} init={{
      height,
      menubar: false,
      statusbar: false,
      branding: false,
      promotion: false,
      directionality: isRTL ? "rtl" : "ltr",
      toolbar_sticky: true,
      toolbar_mode: "sliding",
      plugins: "advlist lists table link image fullscreen",
      toolbar: [
        "undo redo | bold italic underline | fontfamily fontsize | " +
        "forecolor | alignleft aligncenter alignright | bullist numlist | " +
        "table link fullscreen",
      ].join(" | "),
      font_family_formats: [
        "Poppins=Poppins,sans-serif",
        "Arial=Arial,Helvetica,sans-serif",
        "Verdana=Verdana,Geneva,sans-serif",
        "Times New Roman=Times New Roman,Times,serif",
        "Georgia=Georgia,Palatino,serif",
        "Courier New=Courier New,Courier,monospace",
      ].join(";"),
      font_size_formats: "10pt 11pt 12pt 14pt 16pt 18pt 24pt 36pt",
      style_formats: [
        { title: "Paragraph", block: "p" },
        { title: "Heading 1", block: "h1" },
        { title: "Heading 2", block: "h2" },
        { title: "Heading 3", block: "h3" },
        { title: "Code", inline: "code" },
        { title: "Quote", block: "blockquote" },
      ],
      content_langs: [
        { title: "English", code: "en" },
        { title: "हिन्दी", code: "hi" },
      ],
      content_style: `
              @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

              html {
                background-color: ${editorBackground};
              }

              body.mce-content-body {
                font-family: Poppins, Arial, sans-serif;
                font-size: 13px;
                line-height: 1.6;
                color: #263238;
                background-color: ${editorBackground};
                min-height: 100%;
                margin: 0;
                padding: 12px 14px;
                box-sizing: border-box;
              }

              table {
                border-collapse: collapse;
                width: 100%;
              }

              table td,
              table th {
                border: 1px solid #aab4bf;
                padding: 6px;
              }
            `,
    }} />
  </div>);
});
NoteEditorController.displayName = "NoteEditorController";
export default NoteEditorController;
