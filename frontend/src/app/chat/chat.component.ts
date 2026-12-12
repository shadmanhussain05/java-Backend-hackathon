import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BotReply, replyTo, WELCOME } from './chat-replies';

@Component({
  selector: 'app-chat', standalone: true, imports: [FormsModule, RouterLink],
  template: `
    @if (open) {
      <section class="chat-panel" id="company-chat" role="region" aria-label="Nxt gen FAQ assistant" (keydown.escape)="close()">
        <div class="chat-header"><div><strong>Nxt gen assistant</strong><small>Instant answers · Website FAQ</small></div><button type="button" aria-label="Close chat" (click)="close()">×</button></div>
        <div #history class="chat-history" role="log" aria-live="polite" aria-relevant="additions" tabindex="0">
          @for (message of messages; track $index) {
            <div class="bubble" [class.visitor]="message.user"><span class="speaker">{{ message.user ? 'You' : 'FAQ assistant' }}</span><p>{{ message.text }}</p>
              @if (message.path) { <a [routerLink]="message.path" (click)="close()">{{ message.label }} →</a> }
            </div>
          }
        </div>
        <div class="suggestions">@for (topic of topics; track topic) {<button type="button" (click)="send(topic)">{{ topic }}</button>}</div>
        <form (ngSubmit)="send()">
          <label for="chat-question">Your question</label>
          <div class="compose"><input #questionInput id="chat-question" name="question" [(ngModel)]="draft" maxlength="500" autocomplete="off" placeholder="Ask about our services…"><button type="submit" [disabled]="!draft.trim()" aria-label="Send question">Send</button></div>
          <small>Chat stays in memory on this page. Not sent to our team.</small>
        </form>
      </section>
    }
    <button #launcher class="chat-launcher" type="button" [attr.aria-expanded]="open" [attr.aria-label]="open ? 'Close chat' : 'Ask Nxt gen assistant'" [attr.title]="open ? 'Close chat' : 'Ask Nxt gen assistant'" aria-controls="company-chat" (click)="toggle()">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
        @if (open) { <path d="m6 6 12 12M18 6 6 18" /> }
        @else { <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /><path d="M8 10h8M8 14h5" /> }
      </svg>
    </button>
  `,
  styles: [`
    :host{position:fixed;right:24px;bottom:24px;z-index:60;font-family:"Segoe UI",Arial,sans-serif}
    button{cursor:pointer;font:inherit}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #63b4ff;outline-offset:3px}
    .chat-launcher{background:#075fce;color:#fff;border:0;border-radius:50%;width:48px;height:48px;min-width:48px;padding:0;box-shadow:0 4px 14px #10252e26;display:flex;align-items:center;justify-content:center;margin-left:auto;transition:background-color .15s ease}.chat-launcher:hover{background:#064da7}.chat-launcher svg{display:block;flex-shrink:0}
    .chat-panel{margin:0 0 14px;width:370px;max-width:calc(100vw - 32px);max-height:calc(100dvh - 110px);display:flex;flex-direction:column;background:white;border:1px solid #dce2e5;border-radius:16px;box-shadow:0 12px 50px #10252e30;overflow:hidden;color:#17252c}
    .chat-header{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;background:#102b35;color:white}.chat-header strong{font-size:16px}.chat-header small{display:block;color:#b9d6df;font-size:11px;margin-top:3px}.chat-header button{color:white;border:0;background:transparent;font-size:27px;padding:0 6px}
    .chat-history{overflow-y:auto;padding:18px;min-height:100px;max-height:310px;overscroll-behavior:contain}.bubble{padding:12px 14px;background:#f0f4f6;border-radius:10px;margin:0 22px 12px 0;font-size:13px;line-height:1.6;overflow-wrap:anywhere}.visitor{margin:0 0 12px 22px;background:#eaf2ff}.speaker{font-size:10px;font-weight:700;color:#52647b}.bubble p{margin:4px 0}.bubble a{display:inline-block;margin-top:8px;color:#075fce;font-weight:600}
    .suggestions{display:flex;gap:6px;flex-wrap:wrap;padding:0 18px 10px}.suggestions button{border:1px solid #dce2e5;border-radius:20px;background:white;padding:6px 10px;font-size:11px;color:#075fce}
    form{display:block;margin:0;padding:12px 18px 16px;border-top:1px solid #dce2e5}label{display:block;font-size:11px;margin:0 0 6px}.compose{display:flex;gap:8px}.compose input{min-width:0;width:100%;border:1px solid #bdc8cd;border-radius:6px;padding:10px;font-size:13px}.compose button{border:0;border-radius:6px;background:#075fce;color:white;padding:9px 12px;font-size:12px}.compose button:disabled{opacity:.45;cursor:default}form small{display:block;margin-top:8px;font-size:10px;color:#66747b}
    @media(max-width:520px){:host{right:16px;bottom:16px}.chat-history{max-height:38dvh}}
  `]
})
export class ChatComponent {
  open = false;
  draft = '';
  topics = ['Services', 'Careers', 'Contact team'];
  messages: (BotReply & { user?: boolean })[] = [{ text: WELCOME }];
  @ViewChild('launcher') launcher?: ElementRef<HTMLButtonElement>;
  @ViewChild('history') history?: ElementRef<HTMLDivElement>;
  @ViewChild('questionInput') set input(element: ElementRef<HTMLInputElement> | undefined) { element?.nativeElement.focus(); }
  toggle() { if (this.open) this.close(); else this.open = true; }
  close() { this.open = false; this.launcher?.nativeElement.focus(); }
  send(suggestion?: string) {
    const question = (suggestion ?? this.draft).trim().slice(0, 500);
    if (!question) return;
    this.messages = [...this.messages, { user: true, text: question }, replyTo(question)].slice(-40);
    this.draft = '';
    setTimeout(() => { const el = this.history?.nativeElement; if (el) el.scrollTop = el.scrollHeight; });
  }
}
