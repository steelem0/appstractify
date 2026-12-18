import type { Action } from './action.model';
import type { LocalizedText } from './localization.model';

export interface TextFormatting {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  superscript?: boolean;
  subscript?: boolean;
}

export interface TextFragment extends TextFormatting {
  fragments?: never;
  text: LocalizedText;
  action?: Action;
  ariaLabel?: LocalizedText;
}

export type Sentence = TextFormatting &
  ({ text: LocalizedText; fragments?: never } | { text?: never; fragments: readonly TextFragment[] });

export type TextPart = TextFragment | Sentence;
