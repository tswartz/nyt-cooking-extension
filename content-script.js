function getModal() {
  return document.querySelector('[class^="modal_modal-window-container"]');
}

function getContainer() {
  return document.querySelector('main');
}

function getTruncator() {
  return document.querySelector('[data-testid="oma-cooking-truncator-wrapper"]');
}

function getRecipeBody() {
  return document.querySelector('[data-testid="recipe-body"]');
}

let revealed = false;

let commentEdges = [];

const buildNestedComments = (commentEdges) => {
  const commentsById = commentEdges.reduce((acc, edge) => {
    const comment = edge?.node?.comment;
    if (comment) {
      acc[`${comment.id}`] = comment;
    }
    return acc;
  }, {});
  for (const edge of commentEdges) {
    const comment = edge?.node?.comment;
    const { id, replyToID } = comment || {};
    if (replyToID && commentsById[replyToID]) {
      const {replies, ...parentComment} = commentsById[replyToID];
      commentsById[parentComment.id] = {
        ...parentComment,
        replies: replies && replies?.length ? replies.concat([comment]) : [comment]
      };
      delete commentsById[id];
    }
  }
  return Object.values(commentsById).sort((a, b) => b.recommendedCount - a.recommendedCount);
};

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  const intervals = [
    { unit: 'year', seconds: 31536000 },
    { unit: 'month', seconds: 2592000 },
    { unit: 'week', seconds: 604800 },
    { unit: 'day', seconds: 86400 },
    { unit: 'hour', seconds: 3600 },
    { unit: 'minute', seconds: 60 },
    { unit: 'second', seconds: 1 }
  ];

  for (const { unit, seconds: unitSeconds } of intervals) {
    if (Math.abs(seconds) >= unitSeconds || unit === 'second') {
      const value = Math.trunc(-seconds / unitSeconds);
      return rtf.format(value, unit);
    }
  }
}

const renderComment = (comment, isReply) => {
  const div = document.createElement('div');
  const {author, replies, recommendedCount, submittedAt, text} = comment;
  const repliesBlock = replies?.length ? `
    <div style="padding-left: 40px;">
      ${replies.map(reply => renderComment(reply, true)).join('\n')}
    </div>
  ` : '';
  const recommendedBlock = recommendedCount ? `
    <div class="noteactions_noteActions__VlyP0">
      <span style="display: flex;">
        <svg width="18" height="13" fill="none" xmlns="http://www.w3.org/2000/svg" class="noteactions_thumbsUpIcon__48HYT"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.816.694c-.478 0-.698.284-.698.284s.049 1.822.049 2.244c0 .421-2.089 3.79-2.6 4.222-.51.434-1.778 1.173-1.778 1.173-1.514 3.645.347 5.126.347 5.126h.978c.364 0 .814.56 1.307.56h6.39c1.528 0 2.052-1.945.525-1.945 1.528 0 2.054-1.943.526-1.943 1.529 0 2.053-1.947.524-1.947 1.529 0 2.053-1.944.524-1.944h-5.154c.187-.74.53-3.104.53-3.104-.076-1.144-.845-2.586-.845-2.586a1.608 1.608 0 0 0-.625-.14Zm0 .26c.135 0 .283.028.44.085.156.314.7 1.453.771 2.373-.039.268-.352 2.374-.521 3.05l-.081.32h5.486c.23 0 .412.052.524.152a.413.413 0 0 1 .134.321c0 .39-.42.955-1.183.955v.515c.232 0 .413.054.524.154a.406.406 0 0 1 .133.32c0 .392-.421.956-1.18.956v.517c.23 0 .41.053.523.151a.413.413 0 0 1 .133.32c0 .393-.421.958-1.183.958v.516c.231 0 .413.051.525.15a.406.406 0 0 1 .133.32c0 .394-.422.959-1.184.959H7.42c-.19 0-.405-.14-.612-.272-.23-.15-.45-.291-.694-.291h-.879c-.296-.292-1.457-1.684-.24-4.688.286-.169 1.286-.768 1.74-1.153.53-.45 2.688-3.886 2.688-4.42 0-.363-.034-1.727-.045-2.137a.72.72 0 0 1 .438-.131Z" fill="#fff"></path><mask id="thumbs-up_svg__a" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="18" height="15"><path d="M.262 0h17.261v14.997H.262" fill="#fff"></path></mask><g mask="url(#thumbs-up_svg__a)"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.815 0c-.604 0-1.05.295-1.249.55a.713.713 0 0 0-.148.447c0 .017.042 1.645.047 2.156-.212.61-1.954 3.406-2.352 3.764-.378.32-1.338.9-1.676 1.098a.693.693 0 0 0-.293.333c-1.696 4.084.463 5.866.557 5.94.125.098.202.377.434.246l.286-.96c-.05.033.799.957.87 1.002.278.177.659.422 1.129.422h6.39c1.28 0 2.142-.986 2.142-1.909 0-.212-.217-.408-.3-.59.412-.367.821-.87.821-1.353 0-.21-.213-.409-.296-.59.412-.366.822-.87.822-1.355 0-.21-.215-.41-.296-.587.412-.37.822-.871.822-1.359a1.36 1.36 0 0 0-.454-1.031c-.2-.18-.567-.394-1.161-.394h-4.303c.176-.972.361-2.236.372-2.306.007-.05.008-.1.004-.15-.086-1.28-.892-2.802-.927-2.866a.703.703 0 0 0-.344-.316A2.391 2.391 0 0 0 9.815 0Zm0 .694c.175 0 .383.04.626.142 0 0 .769 1.44.845 2.584 0 0-.344 2.363-.53 3.106h4.983c1.528 0 1.002 1.943-.526 1.943 1.53 0 1.003 1.947-.525 1.947 1.529 0 1.004 1.94-.525 1.94 1.529 0 1.175 1.946-.353 1.946H7.42c-.493 0-2.28-2.037-2.28-2.037s-1.866-.003-.351-3.647c0 0 1.267-.741 1.779-1.174.51-.434 2.598-3.8 2.598-4.222C9.166 2.8 9.118.98 9.118.98s.219-.286.697-.286Z" fill="currentColor"></path></g><mask id="thumbs-up_svg__b" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="18" height="15"><path d="M.262 0h17.261v14.997H.262V0Z" fill="#fff"></path></mask><g mask="url(#thumbs-up_svg__b)" fill-rule="evenodd" clip-rule="evenodd"><path d="M4.791 14.49H.605V6.656h4.186v7.834Z" fill="#fff"></path><path d="M.952 14.146h3.496V7H.952v7.147Zm3.84.687H.606a.346.346 0 0 1-.344-.343V6.656a.344.344 0 0 1 .344-.345h4.186a.346.346 0 0 1 .345.345v7.834a.344.344 0 0 1-.345.343Z" fill="currentColor"></path></g></svg>
        <span style="margin-left: 6px;" class="pantry--ui noteactions_fontOverride__Hja9d">${recommendedCount}</span>
      </span>
    </div>
  ` : '';
  const timeBlock = submittedAt ? `<time class="pantry--ui-sm note_noteTime__yIrp_">${timeAgo(submittedAt)}</time>` : '';
  return `
    <div ${isReply ? 'style="padding: 24px 0 12px;"' : 'class="note_note__vjhlc"'}>
      <header class="note_noteHeader__illrc">
        <div class="note_noteMetadata__0yk9F">
          <span class="pantry--ui-strong note_noteOwner__6bK1r">
            <span class="note_displaySpace__ekDvv">${author?.name || 'Commenter'}</span>
          </span>
          ${timeBlock}
        </div>
      </header>
      <div class="note_noteBody__7UXUQ">
        <p style="margin-top: -35px;" class="pantry--ui">
          ${text}
        </p>
        ${recommendedBlock}
    </div>
    ${repliesBlock}
  </div>
  `;
}



function revealRecipe() {
  const modal = getModal();
  if (modal) {
    modal.remove();
    revealed = true;
  }
  const footers = document.querySelectorAll('footer');
  footers.forEach(footer => footer.remove());
  const iframes = document.querySelectorAll('iframe');
  iframes.forEach(iframe => iframe.remove());
  const scripts = document.querySelectorAll('script,link[as="script"]');
  scripts.forEach(script => script.remove());
  const truncator = getTruncator();
  const container = getContainer();
  if (truncator) {
    truncator.remove();
    const recipeBody = getRecipeBody();
    if (recipeBody) {
      const classList = recipeBody.classList;
      const truncatorClasses = Array.from(classList).filter((className) => {
        return className.match('truncator');
      });
      truncatorClasses.forEach((className) => {
        classList.remove(className);
      });
      const comments = buildNestedComments(commentEdges);
      const commentsContainer = document.createElement('div');
      commentsContainer.style = "display: grid;grid-column: 1 / -1;grid-template-columns: subgrid;";
      commentsContainer.innerHTML = `<div style="grid-column: col-start 1 / col-end 8;">${comments?.length ? comments.map(comment => renderComment(comment)).join('\n') : ''}</div>`;
      recipeBody.appendChild(commentsContainer);
    }
    revealed = true;
  } else if (container) {
    container.style.overflowY = 'scroll';
    container.style.height = '1000px';
  }

  const html = document.createElement('html');
  const head = document.createElement('head');
  document.querySelectorAll('head meta,link[rel="stylesheet"],link[as="style"]').forEach(link => {
    head.appendChild(link.cloneNode(true));
  });
  html.appendChild(head);
  html.appendChild(document.querySelector('body').cloneNode(true));

  const blob = new Blob([html.outerHTML], {
    type: 'text/html'
  });
  const url = URL.createObjectURL(blob);
  window.open(url);
}

document.addEventListener("commentsReceived", function(data) {
  if (data?.detail?.commentEdges?.length) {
    commentEdges = commentEdges.concat(data?.detail?.commentEdges);
  }
})

chrome.runtime.onMessage.addListener(
  function(request, sender, sendResponse) {
    if (request && request.type == 'GET_RECIPE_REVEALED') {
      sendResponse({ recipeRevealed: revealed });
    }
    if (request && request.type == 'REVEAL_RECIPE') {
      revealRecipe();
      if (revealed) {
        sendResponse({ recipeRevealed: true });
      }
    }
  }
);
