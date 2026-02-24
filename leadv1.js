/**
 * OceanFriends.ai – Embed Loader v1
 * https://cdn.oceanfriends.ai/embed/v1.js
 *
 * Pure vanilla JS · No dependencies · No global pollution
 * Supports: data-mode="popup" (default) | "inline"
 */
(function () {
    'use strict';

    var DEFAULT_HOST = 'https://app.oceanfriends.ai';

    var script = document.currentScript;
    if (!script) {
        console.error('[OceanFriends] embed script must be loaded synchronously, not as a module.');
        return;
    }

    var centreId = script.getAttribute('data-centre-id');
    var mode = script.getAttribute('data-mode') || 'popup';
    // data-host lets devs point at localhost or staging without editing this file
    var WIDGET_HOST = (script.getAttribute('data-host') || DEFAULT_HOST).replace(/\/$/, '');

    if (!centreId) {
        console.error('[OceanFriends] data-centre-id is required.');
        return;
    }

    var iframeSrc = WIDGET_HOST + '/widget/' + encodeURIComponent(centreId);

    // ─── Create iframe ─────────────────────────────────────────────────────────

    function createIframe() {
        var iframe = document.createElement('iframe');
        iframe.src = iframeSrc;
        iframe.setAttribute('width', '100%');
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('scrolling', 'no');
        iframe.setAttribute('title', 'OceanFriends Chat');
        iframe.setAttribute('allow', 'microphone');
        iframe.style.border = 'none';
        iframe.style.width = '100%';
        iframe.style.height = '600px';
        iframe.style.display = 'block';
        iframe.style.colorScheme = 'normal';
        return iframe;
    }

    // ─── postMessage resize listener ───────────────────────────────────────────

    function attachResizeListener(iframe) {
        window.addEventListener('message', function (e) {
            // Validate origin — only trust messages from widget host
            if (e.origin !== WIDGET_HOST) return;
            if (!e.data || e.data.type !== 'OF_RESIZE') return;
            var h = Number(e.data.height);
            if (isNaN(h) || h <= 0) return;
            iframe.style.height = h + 'px';
        });
    }

    // ─── Inline mode ───────────────────────────────────────────────────────────

    function initInline() {
        var iframe = createIframe();
        script.insertAdjacentElement('afterend', iframe);
        attachResizeListener(iframe);
    }

    // ─── Popup mode ────────────────────────────────────────────────────────────

    function initPopup() {
        var isOpen = false;
        var iframe = createIframe();
        iframe.style.height = '100%';

        // Launcher button
        var btn = document.createElement('button');
        btn.setAttribute('aria-label', 'Open chat');
        btn.setAttribute('aria-haspopup', 'dialog');
        btn.style.cssText = [
            'position:fixed',
            'bottom:20px',
            'right:20px',
            'width:56px',
            'height:56px',
            'border-radius:50%',
            'background-color:#0ea5e9',
            'border:none',
            'cursor:pointer',
            'z-index:2147483646',
            'display:flex',
            'align-items:center',
            'justify-content:center',
            'box-shadow:0 4px 16px rgba(0,0,0,0.2)',
            'transition:transform 0.15s,box-shadow 0.15s',
            'padding:0',
        ].join(';');

        // Chat bubble icon
        btn.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

        btn.addEventListener('mouseenter', function () {
            btn.style.transform = 'scale(1.08)';
            btn.style.boxShadow = '0 6px 20px rgba(0,0,0,0.28)';
        });
        btn.addEventListener('mouseleave', function () {
            btn.style.transform = 'scale(1)';
            btn.style.boxShadow = '0 4px 16px rgba(0,0,0,0.2)';
        });

        // Panel container
        var panel = document.createElement('div');
        var isSmallScreen = window.innerWidth < 430;
        panel.style.cssText = [
            'position:fixed',
            'bottom:88px',
            isSmallScreen ? 'right:0' : 'right:20px',
            isSmallScreen ? 'width:100vw' : 'width:380px',
            'height:600px',
            'border-radius:' + (isSmallScreen ? '0' : '12px'),
            'overflow:hidden',
            'box-shadow:0 8px 32px rgba(0,0,0,0.18)',
            'z-index:2147483645',
            'opacity:0',
            'transform:translateY(16px)',
            'pointer-events:none',
            'transition:opacity 0.2s ease,transform 0.2s ease',
        ].join(';');

        panel.appendChild(iframe);

        // Close button
        var closeBtn = document.createElement('button');
        closeBtn.setAttribute('aria-label', 'Close chat');
        closeBtn.style.cssText = [
            'position:absolute',
            'top:10px',
            'right:10px',
            'width:28px',
            'height:28px',
            'border-radius:50%',
            'background:rgba(0,0,0,0.15)',
            'border:none',
            'cursor:pointer',
            'display:flex',
            'align-items:center',
            'justify-content:center',
            'z-index:1',
            'padding:0',
        ].join(';');
        closeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        panel.appendChild(closeBtn);

        function openPanel() {
            isOpen = true;
            panel.style.opacity = '1';
            panel.style.transform = 'translateY(0)';
            panel.style.pointerEvents = 'auto';
            btn.setAttribute('aria-label', 'Close chat');
            btn.setAttribute('aria-expanded', 'true');
            btn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        }

        function closePanel() {
            isOpen = false;
            panel.style.opacity = '0';
            panel.style.transform = 'translateY(16px)';
            panel.style.pointerEvents = 'none';
            btn.setAttribute('aria-label', 'Open chat');
            btn.setAttribute('aria-expanded', 'false');
            btn.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
        }

        btn.addEventListener('click', function () {
            isOpen ? closePanel() : openPanel();
        });
        closeBtn.addEventListener('click', closePanel);

        // Responsive: handle screen resize
        window.addEventListener('resize', function () {
            var small = window.innerWidth < 430;
            panel.style.width = small ? '100vw' : '380px';
            panel.style.right = small ? '0' : '20px';
            panel.style.borderRadius = small ? '0' : '12px';
        });

        document.body.appendChild(panel);
        document.body.appendChild(btn);

        attachResizeListener(iframe);
    }

    // ─── Init ──────────────────────────────────────────────────────────────────

    function init() {
        if (mode === 'inline') {
            initInline();
        } else {
            initPopup();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
