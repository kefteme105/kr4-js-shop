"""Проверка локальных ссылок и базовой HTML-структуры без зависимостей."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json

ROOT = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path, self.ids, self.refs, self.labels = path, [], [], []
        self.inputs, self.h1, self.titles, self.viewport = [], 0, 0, False
        self.main_count, self.skip_links, self.descriptions = 0, 0, []
        self.inline_handlers, self.scripts = [], []
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.inline_handlers.extend(key for key in attrs if key.startswith('on'))
        if tag == 'script' and 'src' in attrs:
            self.scripts.append(attrs['src'])
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        for key in ('href', 'src'):
            if key in attrs:
                self.refs.append(attrs[key])
        for item in attrs.get('srcset', '').split(','):
            if item.strip():
                self.refs.append(item.strip().split()[0])
        if tag == 'label' and 'for' in attrs:
            self.labels.append(attrs['for'])
        if tag == 'main':
            self.main_count += 1
            assert attrs.get('id') == 'main', f'{self.path.name}: у main нет id="main"'
        if tag == 'a' and attrs.get('class') == 'skip-link':
            self.skip_links += 1
            assert attrs.get('href') == '#main', f'{self.path.name}: неверная ссылка пропуска'
        if 'aria-describedby' in attrs:
            self.descriptions.extend(attrs['aria-describedby'].split())
        if tag == 'h1': self.h1 += 1
        if tag == 'title': self.titles += 1
        if tag == 'meta' and attrs.get('name') == 'viewport':
            self.viewport = 'width=device-width' in attrs.get('content', '')
        if tag == 'img':
            assert 'alt' in attrs, f'{self.path.name}: у изображения нет alt'

pages = {p.name: Page(p) for p in ROOT.glob('*.html')}
assert len(pages) == 6 and 'cart.html' in pages, 'Ожидалось шесть страниц, включая cart.html'
links = 0
for name, page in pages.items():
    assert page.h1 == 1 and page.titles == 1 and page.viewport, f'{name}: h1/title/viewport'
    assert page.main_count == 1 and page.skip_links == 1, f'{name}: main/skip-link'
    assert len(page.ids) == len(set(page.ids)), f'{name}: повтор id'
    assert all(label in page.ids for label in page.labels), f'{name}: неверный label/for'
    assert all(item in page.ids for item in page.descriptions), f'{name}: неверный aria-describedby'
    assert not page.inline_handlers, f'{name}: найдены inline-обработчики {page.inline_handlers}'
    assert 'js/main.js' in page.scripts, f'{name}: не подключён js/main.js'
    for ref in page.refs:
        url = urlsplit(ref)
        if url.scheme or url.netloc:
            continue
        target = page.path.parent / unquote(url.path) if url.path else page.path
        assert target.is_file(), f'{name}: отсутствует {ref}'
        if url.fragment and target.suffix == '.html':
            assert unquote(url.fragment) in pages[target.name].ids, f'{name}: отсутствует якорь {ref}'
        links += 1

products = json.loads((ROOT / 'data/products.json').read_text(encoding='utf-8'))
assert 8 <= len(products) <= 12, 'В каталоге должно быть 8–12 товаров'
required = {'id', 'title', 'category', 'price', 'isAvailable'}
assert all(required <= product.keys() for product in products), 'У товаров нет обязательных полей'
assert len({product['id'] for product in products}) == len(products), 'id товаров должны быть уникальны'
assert all(isinstance(product['price'], (int, float)) for product in products), 'Цена должна быть числом'

source = '\n'.join(path.read_text(encoding='utf-8') for path in (ROOT / 'js').glob('*.js'))
for token in ('querySelector', 'createElement', 'textContent', 'classList', 'addEventListener', 'localStorage'):
    assert token in source, f'В JavaScript не найден обязательный паттерн: {token}'
assert 'alert(' not in source, 'Основные сообщения не должны выводиться через alert()'

print(f'OK: {len(pages)} страниц; {len(products)} товаров; {links} локальных ссылок/ресурсов; HTML, JS и данные проверены.')
