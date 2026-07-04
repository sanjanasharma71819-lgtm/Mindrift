declare module "react-speech-kit" {
  export function useSpeechSynthesis(): {
    speak: (options: { text: string }) => void;
    speaking: boolean;
    cancel: () => void;
    supported: boolean;
    voices: SpeechSynthesisVoice[];
  };
}