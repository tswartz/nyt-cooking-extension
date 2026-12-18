const originalFetch = window.fetch;

window.fetch = async (...args) => {
  const response = await originalFetch(...args);

  // Clone the response so the original caller can still read the body
  const clone = response.clone();

  // Filter by URL if needed
  if (response.url.includes('graphql')) {
    clone.json()
      .then(response => {
        const commentEdges = response?.data?.communityComments?.edges;
        if (commentEdges && commentEdges.length) {
          const event = new CustomEvent('commentsReceived', {
            detail: { commentEdges }
          });
          document.dispatchEvent(event);
        }
      });
  }

  return response;
};


