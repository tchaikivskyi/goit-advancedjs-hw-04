import { fetchPhotosByQuery } from './js/pixabay-api';
import { renderGallery, clearGallery } from './js/render-functions';
import { errorTost, infoTost } from './js/tost';

const refs = {
  form: document.querySelector('.form'),
  loader: document.querySelector('.loader'),
  gallery: document.querySelector('.gallery'),
  blockLoaderMore: document.querySelector('.block-loader-more'),
  btnLoadMore: document.querySelector('.btn-loader-more'),
  textLoaderMore: document.querySelector('.text-loader-more'),
};

let page = 1;
let currentQuery = '';
let totalHits = 0;
const PER_PAGE = 15;

const onSearchFormSubmit = async event => {
  event.preventDefault();
  const searchedQuery = event.target.elements.search.value.trim();

  
  if (!searchedQuery) {
    infoTost('Input please any word!');
    return;
  }

  if (searchedQuery !== currentQuery) {
    currentQuery = searchedQuery;
    page = 1;
    clearGallery();
    refs.textLoaderMore.classList.add('hidden');
  }

  await fetchAndRender(currentQuery);
};

const fetchAndRender = async q => {
  refs.loader.classList.add('active');
  refs.blockLoaderMore.classList.remove('show');

  try {
    const data = await fetchPhotosByQuery(q, page, PER_PAGE);
    totalHits = data.totalHits;

    if (data.totalHits === 0) {
      errorTost(
        'Sorry, there are no images matching your search query. Please try again!'
      );
      return;
    }

    renderGallery(data.hits, { append: page > 1 });

    const totalPages = Math.ceil(totalHits / PER_PAGE);

    if (page < totalPages) {
      refs.blockLoaderMore.classList.add('show');
      refs.btnLoadMore.style.display = 'inline-block';
      refs.textLoaderMore.classList.add('hidden');
    } else {
      refs.blockLoaderMore.classList.add('show');
      refs.btnLoadMore.style.display = 'none';
      refs.textLoaderMore.classList.remove('hidden');
    }

    if (page > 1) {
      smoothScroll();
    }
  } catch (err) {
    errorTost('Error fetching photos. Try again!');
  } finally {
    refs.loader.classList.remove('active');
  }
};

const onLoadMoreClick = async () => {
  page += 1;
  await fetchAndRender(currentQuery);
};

function smoothScroll() {
  const firstCard = refs.gallery.firstElementChild;
  if (!firstCard) return;
  const cardHeight = firstCard.getBoundingClientRect().height;

  window.scrollBy({
    top: cardHeight * 2,
    behavior: 'smooth',
  });
}

refs.form.addEventListener('submit', onSearchFormSubmit);
refs.btnLoadMore.addEventListener('click', onLoadMoreClick);
