<!-- markdownlint-disable MD041 -->

```{=html}
<div class="list quarto-listing-default">
  <% for (const item of items.filter(item =>
    item.project === templateParams.project)) { %>
  <div class="quarto-post image-right" <%= metadataAttrs(item) %>>
    <% if (item.image) { %>
    <div class="thumbnail">
      <a href="<%- item.path %>" class="no-external">
        <img
          loading="lazy"
          src="<%- item.image %>"
          alt="<%- item['image-alt'] || item.title %>"
          class="thumbnail-image"
        />
      </a>
    </div>
    <% } %>
    <div class="body">
      <h3 class="no-anchor listing-title">
        <a href="<%- item.path %>" class="no-external"><%= item.title %></a>
      </h3>
      <% if (item.subtitle) { %>
      <div class="listing-subtitle"><%= item.subtitle %></div>
      <% } %>
    </div>
    <div class="metadata">
      <a href="<%- item.path %>" class="no-external">
        <% if (item.date) { %>
        <div class="listing-date"><%= item.date %></div>
        <% } %>
        <% if (item.author) { %>
        <div class="listing-author"><%= item.author %></div>
        <% } %>
      </a>
      <% if (item.type) { %>
      <div class="metadata-value listing-type"><%= item.type %></div>
      <% } %>
    </div>
  </div>
  <% } %>
</div>
```
