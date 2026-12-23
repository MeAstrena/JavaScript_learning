document.addEventListener('DOMContentLoaded', () => {
    const parseForm = document.getElementById('parseForm');
    const urlInput = document.getElementById('urlInput');
    const testBtn = document.getElementById('testBtn');
    const resultContainer = document.getElementById('resultContainer');
    const loading = document.getElementById('loading');
    const errorMsg = document.getElementById('errorMsg');

    const testHTML = `
        <h1>Весеннее утро</h1>
        <p>Вчера мы гуляли в парке. Там росло 15 деревьев и цвело 24 ромашки.</p>
        <p>Ветер был очень сильный и холодный. Медленный ручей тек по оврагу.</p>
        <p>Ваня нашел 3 красивых камня, а Маша нашла 5 шишек.</p>
        <ul>
            <li>Длинный путь домой</li>
            <li>Осенний листопад</li>
            <li>Всего 100 шагов до дома</li>
        </ul>
    `;

    function parseHTML(htmlText, baseUrl) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');

        doc.querySelectorAll('script').forEach(s => s.remove());

        if (baseUrl) {
            const base = doc.createElement('base');
            base.href = baseUrl;
            doc.head.prepend(base);
        }

        const style = doc.createElement('style');
        style.textContent = `
            .highlight-red { color: red !important; font-weight: bold !important; }
            .highlight-blue { color: blue !important; text-decoration: underline !important; }
            .highlight-green { color: green !important; text-decoration: underline !important; }
        `;
        doc.head.appendChild(style);

        const walker = document.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null, false);
        const textNodes = [];
        let node;
        
        while (node = walker.nextNode()) {
            const tag = node.parentNode.tagName;
            if (tag !== 'STYLE' && tag !== 'TEXTAREA' && tag !== 'TITLE') {
                textNodes.push(node);
            }
        }

        textNodes.forEach(textNode => {
            const text = textNode.nodeValue;
            const regex = /(\d+)|((?<![а-яА-ЯёЁa-zA-Z0-9_])В[а-яА-ЯёЁa-zA-Z]*)|([а-яА-ЯёЁa-zA-Z]*нн[а-яА-ЯёЁa-zA-Z]*)/g;

            const newHTML = text.replace(regex, (match, num, startsWithV, doubleN) => {
                if (num) return `<span class="highlight-red">${match}</span>`;
                if (startsWithV) return `<span class="highlight-blue">${match}</span>`;
                if (doubleN) return `<span class="highlight-green">${match}</span>`;
                return match;
            });

            if (newHTML !== text) {
                const span = document.createElement('span');
                span.innerHTML = newHTML;
                textNode.parentNode.replaceChild(span, textNode);
            }
        });

        return '<!DOCTYPE html>' + doc.documentElement.outerHTML;
    }

    function renderInIframe(fullHtml) {
        resultContainer.innerHTML = '<iframe id="previewFrame" style="width: 100%; height: 80vh; border: none;"></iframe>';
        const iframe = document.getElementById('previewFrame');
        iframe.srcdoc = fullHtml;

        iframe.onload = () => {
            const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
            if (!iframeDoc) return;

            iframeDoc.addEventListener('click', (e) => {
                const link = e.target.closest('a');
                if (!link) return;

                const href = link.getAttribute('href');
                if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;

                e.preventDefault();
                const nextUrl = link.href;
                urlInput.value = nextUrl;
                loadAndParse(nextUrl);
            });
        };
    }

    async function loadAndParse(rawUrl) {
        let url = rawUrl.trim();
        loading.classList.remove('hidden');
        errorMsg.classList.add('hidden');
        resultContainer.innerHTML = '';

        try {
            let response;
            let baseUrl = null;

            if (url.endsWith('.html') && !url.startsWith('http')) {
                response = await fetch(url);
            } else {
                if (!url.startsWith('http')) {
                    url = 'https://' + url;
                }
                baseUrl = url;
                const proxyUrl = 'http://127.0.0.1:8080?' + new URLSearchParams({ url: url });
                response = await fetch(proxyUrl);
            }

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(errText || 'Ошибка сервера: ' + response.status);
            }

            const htmlText = await response.text();
            renderInIframe(parseHTML(htmlText, baseUrl));

        } catch (error) {
            console.error(error);
            errorMsg.textContent = 'Ошибка: ' + error.message;
            errorMsg.classList.remove('hidden');
        } finally {
            loading.classList.add('hidden');
        }
    }

    testBtn.addEventListener('click', () => {
        errorMsg.classList.add('hidden');
        renderInIframe(parseHTML(testHTML, null));
    });

    parseForm.addEventListener('submit', (e) => {
        e.preventDefault();
        loadAndParse(urlInput.value);
    });
});
