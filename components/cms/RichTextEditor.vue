<script setup lang="ts">
import { ClassicEditor, Bold, Essentials, Italic, Mention, Paragraph, Undo, Heading, FontFamily, FontColor, Strikethrough, Subscript, Superscript, Link, BlockQuote, Alignment, TodoList, Indent } from 'ckeditor5';
import { Ckeditor } from '@ckeditor/ckeditor5-vue';
import 'ckeditor5/ckeditor5.css';

interface Props {
  modelValue: string
  placeholder?: string
  disabled?: boolean
  minHeight?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: 'Start writing...',
  disabled: false,
  minHeight: '200px'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const editor = ref(ClassicEditor)

const editorData = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value)
})

const editorConfig = computed(() => ({
  licenseKey: 'GPL',
  plugins: [
    Bold,
    Essentials,
    Italic,
    Mention,
    Paragraph,
    Undo,
    Heading,
    FontFamily,
    FontColor,
    Strikethrough,
    Subscript,
    Superscript,
    Link,
    BlockQuote,
    Alignment,
    TodoList,
    Indent
  ],
  toolbar: [
    'undo', 'redo',
    '|',
    'heading',
    '|',
    'fontfamily', 'fontColor',
    '|',
    'bold', 'italic', 'strikethrough', 'subscript', 'superscript',
    '|',
    'link', 'blockQuote',
    '|',
    'alignment',
    '|',
    'bulletedList', 'numberedList', 'todoList', 'outdent', 'indent'
  ],
  placeholder: props.placeholder,
  isReadOnly: props.disabled
}))
</script>

<template>
  <div class="rich-text-editor" :class="{ 'opacity-50 pointer-events-none': disabled }">
    <ckeditor
      v-model="editorData"
      :editor="editor"
      :config="editorConfig"
      :style="{ minHeight }"
    />
  </div>
</template>

<style scoped>
.rich-text-editor :deep(.ck-editor__editable) {
  min-height: v-bind(minHeight);
}
</style>
