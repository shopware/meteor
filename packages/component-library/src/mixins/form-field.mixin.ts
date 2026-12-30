import { defineComponent, type PropType } from "vue";

export default defineComponent({
  props: {
    mapInheritance: {
      type: Object as PropType<object | null>,
      required: false,
      default: null,
    },

    name: {
      type: String as PropType<string | null>,
      required: false,
      default: null,
    },
  },

  computed: {
    formFieldName() {
      if (this.$attrs.name) {
        return this.$attrs.name as string;
      }

      if (this.name) {
        return this.name;
      }

      return undefined;
    },
  },
});
