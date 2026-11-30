# Live reference — hover / focus / active rules and media queries

Taken from the live theme stylesheets. Includes rules for elements that no measured page shows.

## Media queries

- `only screen and (max-width: 1023px)`
- `only screen and (max-width: 1024px)`
- `only screen and (max-width: 1200px)`
- `only screen and (max-width: 1300px)`
- `only screen and (max-width: 1400px)`
- `only screen and (max-width: 1440px)`
- `only screen and (max-width: 1440px) and (min-width: 1440px)`
- `only screen and (max-width: 1440px) and (min-width: 661px)`
- `only screen and (max-width: 359px)`
- `only screen and (max-width: 360px)`
- `only screen and (max-width: 480px)`
- `only screen and (max-width: 500px)`
- `only screen and (max-width: 569px)`
- `only screen and (max-width: 660px)`
- `only screen and (max-width: 660px) and (max-width: 1400px)`
- `only screen and (max-width: 660px) and (max-width: 660px)`
- `only screen and (max-width: 660px) and (min-width: 180px)`
- `only screen and (max-width: 660px) and (min-width: 320px)`
- `only screen and (max-width: 660px) and (min-width: 5120px)`
- `only screen and (max-width: 660px) and (min-width: 660px)`
- `only screen and (max-width: 660px) and (min-width: 661px)`
- `only screen and (max-width: 768px)`
- `only screen and (max-width: 782px)`
- `only screen and (max-width: 820px)`
- `only screen and (max-width: 840px)`
- `only screen and (max-width: 860px)`
- `only screen and (max-width: 991px)`
- `only screen and (min-width: 1441px)`
- `only screen and (min-width: 1800px)`
- `only screen and (min-width: 1920px)`
- `only screen and (min-width: 1921px)`
- `only screen and (min-width: 2000px)`
- `only screen and (min-width: 660px)`
- `only screen and (min-width: 660px) and (min-width: 5120px)`
- `only screen and (min-width: 660px) and (min-width: 661px)`
- `only screen and (min-width: 661px)`
- `only screen and (min-width: 662px)`
- `only screen and (min-width: 662px) and (min-width: 1024px)`
- `only screen and (min-width: 662px) and (min-width: 5120px)`
- `only screen and (min-width: 662px) and (min-width: 661px)`
- `only screen and (min-width: 768px)`
- `screen and (min-width: 1024px)`
- `screen and (min-width: 1025px)`
- `screen and (min-width: 1400px)`
- `screen and (min-width: 1440px)`
- `screen and (min-width: 180px)`
- `screen and (min-width: 1920px)`
- `screen and (min-width: 5120px)`
- `screen and (min-width: 570px)`
- `screen and (min-width: 660px)`
- `screen and (min-width: 661px)`
- `screen and (min-width: 768px)`
- `screen and (min-width: 821px)`

## State rules

```css
:focus { outline: none; }
.slick-list:focus { outline: none; }
.btn:hover::after, .btn-orange:hover::after, .popup-contactform .contact-form .btn:hover::after, .popup-contactform .contact-form .btn-orange:hover::after { width: 100%; }
.btn:hover::after, .btn-orange:hover::after, .popup-contactform .contact-form .btn:hover::after, .popup-contactform .contact-form .btn-orange:hover::after { transition-delay: 0s; }
.btn:hover span::before, .btn-orange:hover span::before, .popup-contactform .contact-form .btn:hover span::before, .popup-contactform .contact-form .btn-orange:hover span::before { height: 100%; }
.btn:hover span::before, .btn-orange:hover span::before, .popup-contactform .contact-form .btn:hover span::before, .popup-contactform .contact-form .btn-orange:hover span::before { transition-delay: 0.2s; }
.btn:active, .btn-orange:active, .popup-contactform .contact-form .btn:active, .popup-contactform .contact-form .btn-orange:active { background: rgba(255, 255, 255, 0.2); }
.btn.fill:hover, .fill.btn-orange:hover { background-color: transparent; color: rgb(255, 255, 255); }
.btn-white:hover::before { visibility: visible; transform: translateX(-20px); width: calc(100% + 40px); }
.btn-orange:hover, .popup-contactform .contact-form .btn:hover, .popup-contactform .contact-form .btn-orange:hover { background-color: var(--primary-color); color: rgb(255, 255, 255); }
.btn-behance:hover { background: rgb(72, 72, 73); }
.btn-behance:active { background: var(--background); }
.socials-list a:hover { color: var(--primary-color); }
.slick-arrows .arrow:hover { color: var(--primary-color); }
.slick-arrows .arrow:hover.icon-chevron_left::before, .slick-arrows .pagination .arrow.page-numbers.prev:hover::before, .pagination .slick-arrows .arrow.page-numbers.prev:hover::before { transform: translateX(-5px); }
.slick-arrows .arrow:hover.icon-chevron_right::before, .slick-arrows .pagination .arrow.page-numbers.next:hover::before, .pagination .slick-arrows .arrow.page-numbers.next:hover::before { transform: translateX(5px); }
.custom-select .list-values a.current, .custom-select .list-values a:hover { background: rgba(255, 255, 255, 0.2); }
.inp:focus { border-color: rgb(255, 255, 255); }
.inp:focus::-webkit-input-placeholder { color: rgba(255, 255, 255, 0.2); font-family: var(--font); }
.mainheader .hamburger:hover::after { width: 24px; }
@media only screen and (min-width: 660px) .mainmenu .mainmenu-list > ul > .menu-item-has-children:hover > a::after { transform: rotate(0deg); background-image: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTguMTcxODEgNy40NjY5NUw4IDcuMzA0NDFMNy44MjgxOSA3LjQ2Njk1TDMuNDAwMzMgMTEuNjU1OUwyLjM2Mzg2IDEwLjY3NjJMOCA1LjM0NDE1TDEzLjYzNjEgMTAuNjc2MkwxMi41OTk3IDExLjY1NTlMOC4xNzE4MSA3LjQ2Njk1WiIgZmlsbD0iI0Y2NTkzMyIgc3Ryb2tlPSIjMTgxODE4IiBzdHJva2Utd2lkdGg9IjAuNSIvPgo8L3N2Zz4K"); }
@media only screen and (min-width: 660px) .mainmenu .mainmenu-list > ul > .menu-item-has-children:hover .sub-menu { opacity: 1; visibility: visible; margin-top: 0px; display: block !important; }
.mainmenu ul li a:hover span { opacity: 1; }
.mainmenu ul .sub-menu li a:hover { color: var(--primary-color); }
.mainmenu ul .sub-menu li.current-menu-item > a, .mainmenu ul .sub-menu li:hover > a { font-weight: 800; color: var(--primary-color) !important; }
.mainmenu ul .sub-menu li.current-menu-item > a::before, .mainmenu ul .sub-menu li:hover > a::before { content: "/ "; }
.breadcrumbs li a:hover, .breadcrumbs .aioseo-breadcrumb a:hover, .aioseo-breadcrumbs li a:hover, .aioseo-breadcrumbs .aioseo-breadcrumb a:hover { opacity: 1; }
.mainfooter-menu ul li a:hover { text-decoration-color: rgb(255, 255, 255); }
p a:hover, .text-format li a:hover { text-decoration-color: transparent; }
.single-text-format p a:hover, .single-text-format li a:hover { text-decoration-color: transparent; }
.single-text-format .wp-block-image .wp-element-caption a:hover { text-decoration-color: transparent; }
.section-categories_list li a:hover { color: var(--primary-color); }
.section-categories_list li a:hover .num { opacity: 1; }
.section-get-in-touch .footer-menu > ul > li > a:hover { opacity: 0.6; }
@media only screen and (min-width: 660px) .section-get-in-touch .footer-menu .menu-item-has-children:hover > a::after { transform: rotate(0deg); background-image: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTguMTcxODEgNy40NjY5NUw4IDcuMzA0NDFMNy44MjgxOSA3LjQ2Njk1TDMuNDAwMzMgMTEuNjU1OUwyLjM2Mzg2IDEwLjY3NjJMOCA1LjM0NDE1TDEzLjYzNjEgMTAuNjc2MkwxMi41OTk3IDExLjY1NTlMOC4xNzE4MSA3LjQ2Njk1WiIgZmlsbD0iI0Y2NTkzMyIgc3Ryb2tlPSIjMTgxODE4IiBzdHJva2Utd2lkdGg9IjAuNSIvPgo8L3N2Zz4K"); }
@media only screen and (min-width: 660px) .section-get-in-touch .footer-menu .menu-item-has-children:hover .sub-menu { opacity: 1; visibility: visible; margin-top: 0px; display: block !important; }
.section-get-in-touch .footer-menu .sub-menu li.current-menu-item a, .section-get-in-touch .footer-menu .sub-menu li:hover a { font-weight: 600; color: var(--primary-color) !important; }
.section-get-in-touch .footer-menu .sub-menu li.current-menu-item a::before, .section-get-in-touch .footer-menu .sub-menu li:hover a::before { content: "/ "; }
.section-get-in-touch .contact-item a:hover { text-decoration-color: rgb(255, 255, 255); }
.section-allprojects_nav .categories li a:hover::before { opacity: 1; width: 52px; }
.section-allprojects_nav .categories li:hover a, .section-allprojects_nav .categories li.current a { color: rgb(255, 255, 255); }
.section-allprojects_nav .categories li:hover a::before, .section-allprojects_nav .categories li.current a::before { width: 52px; opacity: 1; }
.section-allprojects_list-item:hover .cat { color: rgb(255, 255, 255); }
.section-allprojects_list-item:hover img { filter: grayscale(0%); }
.section-allprojects_list-item:hover .img-cont .btn-behance { opacity: 1; }
.section-allprojects_list-item:hover .title-6, .section-allprojects_list-item:hover .section-faq_item-header { text-shadow: rgba(255, 255, 255, 0.4) 0px 2px 12px; }
.allprojects-filters .select2-container .select2-dropdown .select2-results__option:hover { background-color: transparent; color: rgb(255, 255, 255); font-weight: 700; }
.section-contacts_info-item .content a:hover { text-decoration-color: rgb(255, 255, 255); }
@media only screen and (min-width: 662px) .industries-slider_item:not(.hovered):hover { border-color: rgba(255, 255, 255, 0.6); }
.post-item:hover .post-item_img { box-shadow: rgba(0, 0, 0, 0.3) 0px 0px 2px 2px; }
.post-item:hover .title-wrap .title a { text-decoration-color: rgb(255, 255, 255); }
.post-item:hover:has(.author-card:hover) .title-wrap .title a { text-decoration-color: transparent; }
.blog-list_article:hover { border-bottom-color: rgba(255, 255, 255, 0.6); }
.blog-list_article:hover::before { color: var(--primary-color); }
.blog-list_article:hover .title { color: rgb(255, 255, 255); font-weight: 600; }
.pagination .page-numbers:hover { color: var(--primary-color); }
@media only screen and (min-width: 660px) .services_process-tabs .tabs-nav .tab-item:not(:has(.not_clickable)):hover a { border-color: rgb(255, 255, 255); }
@media only screen and (min-width: 660px) .services_process-tabs .tabs-nav .tab-item:not(:has(.not_clickable)):hover .icon-arrow-br, .services_process-tabs .tabs-nav .tab-item:not(:has(.not_clickable)):hover .blog-list_article::before { opacity: 0.6; }
.ourservices-item:hover { background: rgba(255, 255, 255, 0.03); }
.ourservices-item:active { background: rgba(255, 255, 255, 0.08); }
.recent_posts-item:hover { background: rgba(255, 255, 255, 0.03); }
@media only screen and (max-width: 660px) .recent_posts-item:hover { background: rgba(255, 255, 255, 0.03); }
```
