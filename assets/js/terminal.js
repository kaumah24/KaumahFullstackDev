document.addEventListener("DOMContentLoaded", () => {
  const terminalInput = document.querySelector(".terminal-input");
  const terminalOutput = document.querySelector(".terminal-output");
  const terminalBody = document.querySelector(".terminal-body");

  if (!terminalInput || !terminalOutput || !terminalBody) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const history = [];
  let historyIndex = -1;

  const welcomeMessage = `Welcome to Kaumah's interactive developer console!
Type 'help' or click any quick command below.

`;
  terminalOutput.innerHTML = welcomeMessage;

  // Auto-focus input on terminal area click
  terminalBody.addEventListener("click", () => {
    terminalInput.focus();
  });

  // Quick command chips listener
  document.querySelectorAll(".btn-term-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.getAttribute("data-cmd");
      if (cmd) {
        history.push(cmd);
        historyIndex = history.length;
        processCommand(cmd);
        terminalInput.focus();
      }
    });
  });

  terminalInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const command = terminalInput.value.trim();
      terminalInput.value = "";
      
      if (command) {
        history.push(command);
        historyIndex = history.length;
        processCommand(command);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex--;
        terminalInput.value = history[historyIndex];
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        historyIndex++;
        terminalInput.value = history[historyIndex];
      } else {
        historyIndex = history.length;
        terminalInput.value = "";
      }
    }
  });

  function processCommand(cmd) {
    const escapedCmd = escapeHtml(cmd);
    const promptLine = `<div class="terminal-command-line"><span class="terminal-prompt">guest@kaumahdev:~$</span> <span>${escapedCmd}</span></div>`;

    let response = "";
    const lowerCmd = cmd.toLowerCase().trim();

    // Show typing indicator (skip if reduced motion)
    if (!prefersReducedMotion) {
      const typingIndicator = '<div class="terminal-typing"><span></span><span></span><span></span></div>';
      terminalOutput.innerHTML += promptLine + typingIndicator;
      terminalBody.scrollTop = terminalBody.scrollHeight;

      // Simulate thinking time, then show response
      setTimeout(() => {
        const typingEl = terminalOutput.querySelector('.terminal-typing');
        if (typingEl) typingEl.remove();
        renderResponse();
      }, 600);
    } else {
      terminalOutput.innerHTML += promptLine;
      renderResponse();
    }

    function renderResponse() {
      if (lowerCmd === "help") {
        response = `Available commands:
  about     - Overview of my background & focus
  skills    - Technical stack & proficiency
  projects  - Featured web & mobile projects
  services  - Professional client services
  contact   - Direct email, phone & social handles
  hire      - Book a debugging or architecture session
  clear     - Clear the terminal screen`;
      } else if (lowerCmd === "about") {
        response = `Kaumah | Full-Stack Developer & Software Engineer
Location: Kampala, Uganda
Focus: Scalable web applications, React Native mobile apps, clean APIs & performant systems.`;
      } else if (lowerCmd === "skills") {
        response = `Core Technical Stack:
  [==================] 90%  SEO, Architecture & Performance
  [================= ] 80%  JavaScript / TypeScript / Node.js
  [===============   ] 77%  React Native (iOS & Android)
  [===============   ] 75%  React.js & Modern Frontend
  [==============    ] 68%  Java / SQL / Supabase / Firebase
  [===========       ] 55%  Python & Scripting
  [================  ] 82%  UI/UX Design & Responsive Interfaces`;
      } else if (lowerCmd === "projects") {
        response = `Featured Projects:
  1. MFlix   - Movie Streaming Platform (React, Firebase, Tailwind)
  2. Allegro - Multi-Vendor Marketplace (React, Supabase, Stripe)
  3. Eng. Fred - Construction Services & Lead Gen Platform
Check out the Portfolio section below for live previews and source code.`;
      } else if (lowerCmd === "services") {
        response = `Services Offered:
  - Custom Web Application Design & Engineering
  - Cross-Platform Mobile Apps (React Native)
  - Database Engineering & API Architecture
  - High-Conversion Branding & Motion Design`;
      } else if (lowerCmd === "hire" || lowerCmd === "book") {
        response = `Ready to collaborate?
  - Book a Session: Check the 'Book a Session' section below
  - WhatsApp: +256 743 626 433
  - Email: kaumah.ug@gmail.com`;
      } else if (lowerCmd === "contact" || lowerCmd === "socials") {
        response = `Direct Channels:
  - Email:    kaumah.ug@gmail.com
  - WhatsApp: +256 743 626 433
  - GitHub:   https://github.com/kaumah24
  - LinkedIn: https://linkedin.com/in/kaumah-tadeo-544858350
  - TikTok:   @kaumahfullstackdeveloper`;
      } else if (lowerCmd === "clear") {
        terminalOutput.innerHTML = "";
        return;
      } else {
        response = `Command not found: '${escapedCmd}'. Type 'help' to see available commands.`;
      }

      terminalOutput.innerHTML += `<div class="terminal-response">${response}</div>`;

      // Auto scroll to bottom
      setTimeout(() => {
        terminalBody.scrollTop = terminalBody.scrollHeight;
      }, 10);
    }
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});
