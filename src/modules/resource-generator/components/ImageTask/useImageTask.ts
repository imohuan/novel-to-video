export function useImageTask() {
  function getPrompt(prompt: string) {
    const lastBracketIndex = prompt.lastIndexOf("[");
    if (lastBracketIndex === -1) {
      return prompt;
    }
    return prompt.substring(0, lastBracketIndex).trim();
  }

  function getModelName(modelFull: string) {
    const [driver, model] = modelFull.split(":");
    if (!model) return driver;
    return model;
  }

  function getRotation(index: number): number {
    const rotations = [-8, 5, -8];
    return rotations[index] || 0;
  }

  function getStackedImagesWidth(count: number): string {
    const imageWidth = 36;
    const overlap = 12;
    const displayCount = Math.min(count, 3);
    return `${imageWidth + (displayCount - 1) * (imageWidth - overlap)}px`;
  }

  function formatElapsedTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}:${secs}s` : `${secs}s`;
  }

  return {
    getPrompt,
    getModelName,
    getRotation,
    getStackedImagesWidth,
    formatElapsedTime,
  };
}
