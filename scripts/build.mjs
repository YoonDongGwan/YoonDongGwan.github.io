import { cp, mkdir, readFile, writeFile, mkdtemp, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'src');
const content = path.join(root, 'content');
const output = await mkdtemp(path.join(root, '.build-'));
const posts = JSON.parse(await readFile(path.join(content, 'catalog.json'), 'utf8'))
  .sort((a, b) => b.date.localeCompare(a.date));
const siteName = '윤동관의 놀이터';
const categories = ['Observability', 'Kubernetes', 'Infrastructure', 'AI', 'DevOps'];
const feature = posts.find(p => p.slug === 'envoy-ai-gateway') || posts[0];
const series = posts.filter(p => p.category === 'Observability').reverse();
const legacy = JSON.parse(await readFile(path.join(content, 'legacy/index.json'), 'utf8'));
const publicOrigin = 'https://yoondonggwan.github.io/';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const iconPaths = {
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  sort: '<path d="M4 6h16M4 12h11M4 18h6"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>'
};
const icon = id => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + iconPaths[id] + '</svg>';
const mark = '<span class="brandmark" aria-hidden="true"><i></i><i></i><i></i></span>';
const brand = mark + '<span>' + siteName + '</span>';
const postURL = (post, base) => base + 'posts/' + post.slug + '/index.html';
const date = post => '<time datetime="' + escape(post.date) + '">' + escape(post.date.replaceAll('-', '. ')) + '.</time>';
const taxonomy = post => '<span class="category">' + escape(post.category) + '</span>';

function coverURL(post, base) {
  return base + 'assets/covers/' + post.slug + '.png';
}
function card(post, base, hidden = false) {
  return '<article class="card" data-category="' + escape(post.category) + '" data-date="' + escape(post.date) + '" data-featured="' + (post === feature) + '"' + (hidden ? ' hidden' : '') + '>' + '<a href="' + postURL(post,base) + '">' +
    '<div class="cover"><img src="' + coverURL(post,base) + '" alt="" loading="lazy"></div><div class="card-text">' + taxonomy(post) + '<h3>' + escape(post.title) + '</h3><p>' + escape(post.description) + '</p>' + date(post) + '</div></a></article>';
}
function header(base, page) {
  const routes = [['home','포스팅','index.html'],['series','시리즈','series/index.html'],['about','소개','about/index.html']];
  return '<a class="skip" href="#main">본문으로 이동</a><header><div class="wrap top"><a class="brand" href="' + base + 'index.html">' + brand + '</a><nav aria-label="주 메뉴">' + routes.map(([id,label,url]) => '<a ' + (id===page?'aria-current="page"':'') + ' href="' + base + url + '">' + label + '</a>').join('') + '</nav><button type="button" class="search-trigger" aria-label="포스팅 검색">' + icon('search') + '</button></div></header>';
}
function layout(base, page, title, description, body) {
  const results = posts.map(post => '<a class="result" data-search="' + escape([post.title,post.description,post.category,...post.tags].join(' ').toLowerCase()) + '" href="' + postURL(post,base) + '">' + taxonomy(post) + '<strong>' + escape(post.title) + '</strong></a>').join('');
  return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escape(title) + '</title><meta name="description" content="' + escape(description) + '"><link rel="alternate" type="application/atom+xml" href="' + base + 'feed.xml" title="윤동관의 놀이터"><meta name="theme-color" content="#ffffff"><link rel="icon" href="' + base + 'favicon.svg"><link rel="stylesheet" href="' + base + 'style.css"><script defer src="' + base + 'app.js"></script></head><body>' + header(base,page) +
    '<main id="main" class="wrap">' + body + '</main><footer><div class="wrap foot"><a class="brand" href="' + base + 'index.html">' + brand + '</a><span>© 윤동관</span></div></footer><dialog aria-labelledby="search-title"><div class="dialog-top"><h2 id="search-title">포스팅 검색</h2><button class="icon-button" aria-label="검색 닫기">' + icon('close') + '</button></div><label class="search-field">' + icon('search') + '<input type="search" aria-label="검색어" placeholder="제목, 기술 또는 태그로 검색" autocomplete="off"></label><p class="results-count" aria-live="polite"></p><div class="results">' + results + '</div></dialog></body></html>';
}
function withContents(body) {
  const headings = [...body.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)];
  if (headings.length < 3) return body;

  const links = headings.map(([, id, title]) => {
    return '<li><a href="#' + encodeURIComponent(id) + '">' + title + '</a></li>';
  }).join('');
  const contents = '<nav class="article-contents" aria-label="본문 목차">' +
    '<h2>목차</h2><ol>' + links + '</ol></nav>';
  const lede = body.match(/^<p class="article-lede">[\s\S]*?<\/p>\n/);
  if (!lede) return contents + body;
  return lede[0] + contents + body.slice(lede[0].length);
}

async function save(name, html) {
  const dest = path.join(output, name);
  await mkdir(path.dirname(dest), {recursive:true});
  await writeFile(dest, html);
}

function home() {
  const featureTitle = feature.slug === 'envoy-ai-gateway' ? 'Envoy AI Gateway로<br>LLM Gateway 구축하기' : escape(feature.title);
  return '<a class="hero" href="' + postURL(feature,'') + '"><div class="hero-art" aria-hidden="true"><img src="' + coverURL(feature,'') + '" alt="" fetchpriority="high"></div><div class="hero-copy"><span class="featured">추천 포스팅</span><h1>' + featureTitle + '</h1><p>' + escape(feature.description) + '</p><div class="byline"><span class="avatar" aria-hidden="true">DY</span><strong>윤동관</strong><b>·</b>' + date(feature) + '</div></div></a>' +
    '<section class="archive" aria-labelledby="articles"><h2 id="articles">포스팅</h2><div class="toolbar"><div class="filters" role="group" aria-label="카테고리">' + ['전체',...categories.filter(c => posts.some(p => p.category===c))].map((c,i)=>'<button type="button" data-filter="' + escape(c) + '" aria-pressed="' + (i===0) + '">' + escape(c) + '</button>').join('') + '</div><label class="sorting">' + icon('sort') + '<select aria-label="포스팅 정렬"><option value="new">최신순</option><option value="old">오래된순</option></select>' + icon('chevron') + '</label></div><div class="cards">' + posts.filter(p=>p!==feature).map(p=>card(p,'')).join('') + card(feature,'',true) + '</div></section>';
}
const seriesPage = '<section class="subpage"><p class="eyebrow">SERIES</p><h1>시리즈</h1><div class="series-head"><h2>Observability</h2><p>메트릭, 로그, 트레이스를 차례로 살펴보는 글 ' + series.length + '편</p></div><div class="cards">' + series.map(p=>card(p,'../')).join('') + '</div></section>';
const aboutPage = '<section class="subpage about"><p class="eyebrow">ABOUT</p><h1>윤동관의 놀이터</h1><div class="profile"><div class="profile-icon">' + mark + '</div><div><h2>윤동관</h2><span>DevOps 엔지니어</span></div></div><p>DevOps, Cloud Native, Micro Service Architecture 등 현대적인 기술에 관심을 갖고 탐구하고 있습니다.</p><p>이 블로그에서는 제가 경험했던 상황이나, 진행했던 프로젝트를 기반으로 저와 같은 고민을 하고 계신 다른 분들을 위해 배운 점을 공유하고자 합니다.</p></section>';

await cp(source,output,{recursive:true});
await save('index.html',layout('','home',siteName,'DevOps 엔지니어 윤동관의 기술 블로그',home()));
await save('series/index.html',layout('../','series','시리즈 · '+siteName,'기술 주제별로 모아 읽는 시리즈',seriesPage));
const oldLinks = '<section class="related old-links"><h2>이전 블로그 글</h2>' + legacy.map(p => '<a href="../' + p.url + '">' + escape(p.title) + '</a>').join('') + '</section>';
await save('about/index.html',layout('../','about','소개 · '+siteName,'DevOps 엔지니어 윤동관을 소개합니다.',aboutPage.replace('</section>',oldLinks+'</section>')));
for (const post of posts) {
  if (!/^[a-z0-9-]+$/.test(post.slug)) throw Error('잘못된 글 주소: ' + post.slug);
  const body = await readFile(path.join(content,'posts',post.slug+'.html'),'utf8');
  const related = series.includes(post) ? '<aside class="related"><h2>Observability 시리즈</h2>' + series.map(p => p===post ? '<strong aria-current="page">'+escape(p.title)+'</strong>' : '<a href="'+postURL(p,'../../')+'">'+escape(p.title)+'</a>').join('') + '</aside>' : '';
  const article = '<article class="article"><div class="article-head">' + taxonomy(post) + '<h1>' + escape(post.title) + '</h1><p>' + escape(post.description) + '</p><div class="byline"><span class="avatar">DY</span><strong>윤동관</strong><b>·</b>' + date(post) + '</div></div><div class="prose">' + withContents(body) + '</div><div class="article-foot"><div class="tags">' + post.tags.map(t=>'<span>#'+escape(t)+'</span>').join('') + '</div></div>' + related + '<a class="backlink" href="../../index.html#articles">전체 포스팅 보기</a></article>';
  await save('posts/'+post.slug+'/index.html',layout('../../','home',post.title+' · '+siteName,post.description,article));
}
try { await cp(path.join(content,'media'),path.join(output,'media'),{recursive:true}); } catch(error) { if(error.code!=='ENOENT') throw error; }
for (const post of legacy) {
  const prefix = '../'.repeat(post.url.split('/').length - 1);
  const body = await readFile(path.join(content,'legacy',post.file),'utf8');
  const article = '<article class="article"><div class="article-head"><span class="category">아카이브</span><h1>' + escape(post.title) + '</h1>' + date(post) + '</div><div class="prose">' + withContents(body) + '</div></article>';
  await save(post.url, layout(prefix,'home',post.title+' · '+siteName,post.title,article));
}
await cp(path.join(root,'img'),path.join(output,'img'),{recursive:true,filter:p=>path.basename(p)!=='.DS_Store'});
const feedPosts = posts.map(post=>({...post,url:'posts/'+post.slug+'/'})).concat(legacy);
const entries = feedPosts.map(post=>'<entry><title>'+escape(post.title)+'</title><link href="'+publicOrigin+post.url+'"/><id>'+publicOrigin+post.url+'</id><updated>'+post.date+'T00:00:00+09:00</updated><summary>'+escape(post.description || post.title)+'</summary></entry>').join('');
await save('feed.xml','<?xml version="1.0" encoding="UTF-8"?><feed xmlns="http://www.w3.org/2005/Atom"><title>'+siteName+'</title><id>'+publicOrigin+'</id><link href="'+publicOrigin+'"/><link rel="self" href="'+publicOrigin+'feed.xml"/><updated>'+posts[0].date+'T00:00:00+09:00</updated><author><name>윤동관</name></author>'+entries+'</feed>');
await save('404.html',layout(publicOrigin,'','페이지를 찾을 수 없습니다 · '+siteName,'페이지를 찾을 수 없습니다.','<section class="subpage"><p class="eyebrow">404</p><h1>페이지를 찾을 수 없습니다</h1><a class="backlink" href="'+publicOrigin+'">포스팅 목록으로 이동</a></section>'));
await save('.nojekyll','');
await rm(path.join(root,'dist'),{recursive:true,force:true});
await rename(output,path.join(root,'dist'));
console.log(posts.length+'편의 포스팅을 dist에 생성했습니다.');
