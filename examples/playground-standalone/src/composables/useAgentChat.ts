import { computed, ref } from "vue";

export interface AgentMessage {
  id: number;
  author: "user" | "assistant";
  /** The typed text of the user. Answers have none: they are mocked with placeholder bars. */
  text?: string;
}

const ANSWER_DELAY = 1000;

// One conversation for the whole app: the bar, the panel and the agent page share it.
const messages = ref<AgentMessage[]>([]);
const pendingAnswers = ref(0);
const isThinking = computed(() => pendingAnswers.value > 0);

/** Adds the message to the conversation. There is no agent behind it, so a mock answers. */
function send(text: string) {
  messages.value.push({
    id: messages.value.length + 1,
    author: "user",
    text,
  });
  pendingAnswers.value++;

  setTimeout(() => {
    messages.value.push({
      id: messages.value.length + 1,
      author: "assistant",
    });
    pendingAnswers.value--;
  }, ANSWER_DELAY);
}

export function useAgentChat() {
  return { messages, isThinking, send };
}
