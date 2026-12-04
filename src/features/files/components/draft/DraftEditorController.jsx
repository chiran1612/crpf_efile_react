import { Editor } from "@tinymce/tinymce-react";
import { HINTS } from "../../../../constants/messages";
/** Ordinary Draft editor only. Green/Yellow Note editor is not changed. */
export default function DraftEditorController({ value, onChange, disabled }) {
  return <Editor licenseKey="gpl" tinymceScriptSrc="/tinymce/tinymce.min.js" value={value} disabled={disabled} onEditorChange={onChange} init={{
    height: "100%",
    resize: false,
    menubar: false,
    branding: false,
    promotion: false,
    statusbar: false,
    // TinyMCE keeps one toolbar row and scrolls horizontally when space is limited.
    toolbar_mode: "scrolling",
    plugins: "lists link table image code",
    toolbar: "hashtag | undo redo | blocks fontsize | bold italic underline strikethrough | forecolor backcolor | alignleft aligncenter alignright | bullist numlist | table link | removeformat code",
    setup: (editor) => {
      const insertTag = (tag) => {
        editor.focus();
        editor.insertContent(`#${tag}#`);
      };
      editor.ui.registry.addMenuButton("hashtag", {
        text: "#",
        tooltip: "Insert Hashtag",
        fetch: (callback) => callback([
          { type: "menuitem", text: "Approved By Name", onAction: () => insertTag("ApprovedByName") },
          { type: "menuitem", text: "File No.", onAction: () => insertTag("FileNo") },
          { type: "menuitem", text: "Draft No.", onAction: () => insertTag("DraftNo") },
          { type: "menuitem", text: "Subject", onAction: () => insertTag("Subject") },
          { type: "menuitem", text: "Date", onAction: () => insertTag("Date") },
          { type: "menuitem", text: "Current User", onAction: () => insertTag("CurrentUser") },
          {
            type: "menuitem", text: "Custom Hashtag…", onAction: () => {
              const input = window.prompt(HINTS.DRAFT.HASHTAG_PROMPT, "");
              if (input === null)
                return;
              const tag = input.trim().replace(/^#+|#+$/g, "").replace(/[^a-zA-Z0-9_]/g, "");
              if (tag)
                insertTag(tag);
            }
          }
        ])
      });
    },
    content_style: "body {font-family:Arial,sans-serif;font-size:13px;color:#25374b;background:#fff;padding:14px;}"
  }} />;
}
