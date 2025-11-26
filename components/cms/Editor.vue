<script setup lang="ts">
import { ClassicEditor, Bold, Essentials, Italic, Mention, Paragraph, Undo,Heading,FontFamily,FontColor,Strikethrough,Subscript,Superscript,Link,BlockQuote,Alignment,TodoList,Indent } from 'ckeditor5';
import { Ckeditor } from '@ckeditor/ckeditor5-vue';
import 'ckeditor5/ckeditor5.css';

const postStore = usePostStore()

const editor = ref(ClassicEditor)
const editorData = ref<string>('')
const editorConfig = {
    licenseKey: 'GPL',
    plugins: [ Bold, Essentials, Italic, Mention, Paragraph, Undo, Heading, FontFamily, FontColor, Strikethrough, Subscript, Superscript, Link, BlockQuote, Alignment, TodoList, Indent ],
    toolbar: [
        'undo', 'redo',
        '|',
        'heading',
        '|',
        'fontfamily', 'fontsize', 'fontColor', 'fontBackgroundColor',
        '|',
        'bold', 'italic', 'strikethrough', 'subscript', 'superscript', 'code',
        '|',
        'link', 'uploadImage', 'blockQuote', 'codeBlock',
        '|',
        'alignment',
        '|',
        'bulletedList', 'numberedList', 'todoList', 'outdent', 'indent'
    ],
}
</script>

<template>
    <ckeditor
            v-model="postStore.selectedPost.content"
            :editor="editor"
            :config="editorConfig"
        />
</template>