import React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo,
  Redo,
} from "lucide-react";

const BlogEditor = ({ value, onChange }) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-600 dark:text-blue-400 underline",
        },
      }),
      Image,
      Placeholder.configure({
        placeholder: "Write your blog content here...",
      }),
    ],
    content: value || "",
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose lg:prose-lg max-w-none min-h-[250px] p-4 focus:outline-none blog-content min-h-[250px] p-4 focus:outline-none",
      },
    },
  });

  if (!editor) return null;

  const buttonClass = (active) =>
    `p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition ${
      active
        ? "bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300"
        : "text-gray-700 dark:text-gray-200"
    }`;

  const addLink = () => {
    const previousUrl = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter URL", previousUrl);

    if (url === null) return;

    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const addImage = () => {
    const url = window.prompt("Enter image URL");

    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  return (
    <div className="border border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-900">
      <div className="flex flex-wrap gap-1 p-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <button
          type="button"
          title="Bold"
          className={buttonClass(editor.isActive("bold"))}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={18} />
        </button>

        <button
          type="button"
          title="Italic"
          className={buttonClass(editor.isActive("italic"))}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={18} />
        </button>

        <button
          type="button"
          title="Heading 1"
          className={buttonClass(editor.isActive("heading", { level: 1 }))}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        >
          <Heading1 size={18} />
        </button>

        <button
          type="button"
          title="Heading 2"
          className={buttonClass(editor.isActive("heading", { level: 2 }))}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 size={18} />
        </button>

        <button
          type="button"
          title="Bullet List"
          className={buttonClass(editor.isActive("bulletList"))}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List size={18} />
        </button>

        <button
          type="button"
          title="Numbered List"
          className={buttonClass(editor.isActive("orderedList"))}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered size={18} />
        </button>

        <button
          type="button"
          title="Blockquote"
          className={buttonClass(editor.isActive("blockquote"))}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote size={18} />
        </button>

        <button
          type="button"
          title="Add Link"
          className={buttonClass(editor.isActive("link"))}
          onClick={addLink}
        >
          <LinkIcon size={18} />
        </button>

        <button
          type="button"
          title="Add Image"
          className={buttonClass(false)}
          onClick={addImage}
        >
          <ImageIcon size={18} />
        </button>

        <button
          type="button"
          title="Undo"
          className={buttonClass(false)}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo size={18} />
        </button>

        <button
          type="button"
          title="Redo"
          className={buttonClass(false)}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo size={18} />
        </button>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
};

export default BlogEditor;
