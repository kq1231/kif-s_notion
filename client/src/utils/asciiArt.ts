import figlet from 'figlet';

// ASCII Art utilities for the application using figlet

// Available figlet fonts
export type FigletFont = 'Standard' | 'Ghost' | 'Cosmike' | 'Bloody' | 'Avatar';

// Generate ASCII text banner using figlet
export function generateBanner(text: string, font: FigletFont = 'Standard'): Promise<string> {
  return new Promise((resolve, reject) => {
    figlet.text(text, { font }, (err, result) => {
      if (err) reject(err);
      else resolve(result || '');
    });
  });
}

// Synchronous version with default font
export function generateBannerSync(text: string): string {
  return figlet.textSync(text);
}

// Format a task for clipboard copying
export function formatTaskForCopy(task: { text: string; done: number }, includeProject?: string): string {
  const checkbox = task.done ? '[x]' : '[ ]';
  const project = includeProject ? ` (${includeProject})` : '';
  return `${checkbox} ${task.text}${project}`;
}

// Format multiple tasks for clipboard
export function formatTasksForCopy(tasks: Array<{ text: string; done: number }>, includeProject?: string): string {
  return tasks.map((t) => formatTaskForCopy(t, includeProject)).join('\n');
}
