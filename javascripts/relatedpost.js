
const composerForm = document.querySelector("#composer-form");
const concernText = document.querySelector("#concern-text");
const concernPhoto = document.querySelector("#concern-photo");
const newPosts = document.querySelector("#new-posts");
let postSequence = 0;

composerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const post = document.createElement("article");
    post.className = "content";
    post.id = `concern-${Date.now()}-${++postSequence}`;
    post.innerHTML = `
        <div class="name">
            <h2>Earl James Manhinamon</h2>
            <p class="meta">Posted just now · Community concern</p>
        </div>
        <div class="dtls">
            <div class="issue">
                <p class="post-text"></p>
                <div class="image"></div>
            </div>
            <div class="int">
                    <button class="int-action react" type="button" data-action="react" aria-label="React to concern" aria-pressed="false">
                        <img src="../images/interaction/react.jpg" alt="">
                        <span class="count">0</span>
                    </button>
                    <button class="int-action comment" type="button" data-action="comment" aria-label="Comment on concern" aria-expanded="false">
                        <img src="../images/interaction/comment.jpg" alt="">
                        <span class="count">0</span>
                    </button>
                    <button class="int-action share" type="button" data-action="share" aria-label="Copy concern link">
                        <img src="../images/interaction/share.jpg" alt="">
                        <span class="count">0</span>
                    </button>
            </div>
                <section class="cm" hidden aria-label="Comments">
                    <ul class="cl"></ul>
                    <form class="cf">
                        <textarea aria-label="Write a comment" rows="2" maxlength="500" placeholder="Write a comment..." required></textarea>
                        <button class="cs" type="submit">Comment</button>
                    </form>
                    <p class="msg" aria-live="polite"></p>
                </section>
        </div>
    `;

    post.querySelector(".post-text").textContent = concernText.value.trim();

    if (concernPhoto.files.length > 0) {
        const image = document.createElement("img");
        image.src = URL.createObjectURL(concernPhoto.files[0]);
        image.alt = "Uploaded concern";
        post.querySelector(".image").appendChild(image);
    }

    newPosts.prepend(post);
    composerForm.reset();
});

document.addEventListener("click", async (event) => {
    const button = event.target.closest(".int-action");
    if (!button) {
        return;
    }

    const post = button.closest(".content");
    const status = post.querySelector(".msg");
    const count = button.querySelector(".count");

    if (button.dataset.action === "react") {
        const hasReacted = button.getAttribute("aria-pressed") === "true";
        button.setAttribute("aria-pressed", String(!hasReacted));
        count.textContent = String(Number(count.textContent) + (hasReacted ? -1 : 1));
        status.textContent = hasReacted ? "Reaction removed." : "You reacted to this concern.";
        return;
    }

    if (button.dataset.action === "comment") {
        const comments = post.querySelector(".cm");
        const isOpening = comments.hidden;
        comments.hidden = !isOpening;
        button.setAttribute("aria-expanded", String(isOpening));
        if (isOpening) {
            comments.querySelector("textarea").focus();
        }
        return;
    }

    if (button.dataset.action === "share") {
        button.disabled = true;
        try {
            const postUrl = new URL(window.location.href);
            postUrl.hash = post.id;
            await copyToClipboard(postUrl.href);
            count.textContent = String(Number(count.textContent) + 1);
            status.textContent = "Concern link copied.";
        } catch {
            status.textContent = "Could not copy the link. Check your browser clipboard permissions.";
        } finally {
            button.disabled = false;
        }
    }
});

document.addEventListener("submit", (event) => {
    if (!event.target.matches(".cf")) {
        return;
    }

    event.preventDefault();
    const form = event.target;
    const post = form.closest(".content");
    const textarea = form.querySelector("textarea");
    const comment = textarea.value.trim();
    if (!comment) {
        textarea.value = "";
        textarea.focus();
        return;
    }

    const item = document.createElement("li");
    item.className = "ci";
    item.innerHTML = `
        <img class="cava" src="../images/navigation/account.jpg" alt="">
        <div class="cbody">
            <strong class="cby">Earl James Manhinamon</strong>
            <p class="ctext"></p>
        </div>
    `;
    item.querySelector(".ctext").textContent = comment;
    post.querySelector(".cl").appendChild(item);

    const count = post.querySelector('[data-action="comment"] .count');
    count.textContent = String(Number(count.textContent) + 1);
    post.querySelector(".msg").textContent = "Comment added.";
    form.reset();
});

async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();

    if (!copied) {
        throw new Error("Clipboard copy failed.");
    }
}
