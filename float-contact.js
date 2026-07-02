(() => {
  const PHONE = "+86 18578391530";
  const WHATSAPP_QR = "/assets/float/whatsapp-qr.png";
  const WECHAT_QR = "/assets/float/wechat-qr.png";
  const ZALO_QR = "/assets/float/zalo-qr.png";

  const icons = {
    phone:
      '<svg class="float-contact__svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24 11.36 11.36 0 003.56.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.36 11.36 0 00.57 3.56 1 1 0 01-.25 1.01l-2.2 2.22z"/></svg>',
    whatsapp:
      '<svg class="float-contact__svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.881 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
    wechat:
      '<svg class="float-contact__svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098 10.16 10.16 0 002.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178A1.17 1.17 0 014.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178 1.17 1.17 0 01-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.708.512-5.227 1.769-2.669 2.222-2.571 5.866-.004 8.072a.59.59 0 01.213.666l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098c.919.301 1.885.464 2.85.464 4.8 0 8.691-3.288 8.691-7.343 0-3.166-2.085-5.883-5.092-7.15-.5-.206-1.022-.35-1.57-.418zm-2.013 3.492c.535 0 .969.44.969.983a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.543.434-.983.97-.983zm4.844 0c.535 0 .969.44.969.983a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.543.434-.983.969-.983z"/></svg>',
    zalo:
      '<svg class="float-contact__svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C6.48 2 2 5.82 2 10.5c0 2.4 1.17 4.56 3.03 6.12L4 22l5.55-2.91c.74.11 1.5.17 2.28.17 1.09 0 2.13-.2 3.08-.56L20 22l-1.05-5.38C20.83 15.06 22 12.9 22 10.5 22 5.82 17.52 2 12 2zm0 1.5c4.69 0 8.5 2.91 8.5 6.5s-3.81 6.5-8.5 6.5c-.7 0-1.38-.08-2.03-.23l-.47-.12-2.78 1.46.59-2.88-.38-.45C4.9 13.4 3.5 12.02 3.5 10.5 3.5 6.91 7.31 4 12 4zm-2.2 4.2h.01c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm4.4 0h.01c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1z"/></svg>',
  };

  const channels = [
    {
      key: "phone",
      label: "Phone",
      hint: PHONE,
      popType: "text",
    },
    {
      key: "whatsapp",
      label: "WhatsApp",
      qr: WHATSAPP_QR,
    },
    {
      key: "zalo",
      label: "Zalo",
      qr: ZALO_QR,
    },
    {
      key: "wechat",
      label: "WeChat",
      qr: WECHAT_QR,
    },
  ];

  function popInner(channel) {
    if (channel.popType === "text") {
      return (
        '<span class="float-contact__pop-inner float-contact__pop-inner--text">' +
        '<span class="float-contact__hint">' +
        channel.hint +
        "</span></span>"
      );
    }
    return (
      '<span class="float-contact__pop-inner">' +
      '<img class="float-contact__qr" src="' +
      channel.qr +
      '" width="120" height="120" alt="" loading="lazy" decoding="async" />' +
      "</span>"
    );
  }

  function channelBtn(channel) {
    return (
      "<li>" +
      '<button type="button" class="float-contact__btn float-contact__btn--' +
      channel.key +
      '" data-float-channel="' +
      channel.key +
      '" aria-label="' +
      channel.label +
      '">' +
      icons[channel.key] +
      '<span class="float-contact__pop" role="tooltip">' +
      popInner(channel) +
      "</span></button></li>"
    );
  }

  function mount() {
    document.querySelector(".float-contact")?.remove();

    const root = document.createElement("aside");
    root.className = "float-contact";
    root.setAttribute("aria-label", "Quick contact");
    root.innerHTML =
      '<ul class="float-contact__list">' + channels.map(channelBtn).join("") + "</ul>";

    document.body.appendChild(root);

    const coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    root.querySelectorAll(".float-contact__btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        if (!coarse) return;
        const wasOpen = btn.classList.contains("is-open");
        root.querySelectorAll(".float-contact__btn.is-open").forEach((b) => b.classList.remove("is-open"));
        if (!wasOpen) btn.classList.add("is-open");
      });
    });

    if (coarse) {
      document.addEventListener(
        "click",
        (e) => {
          if (!root.contains(e.target)) {
            root.querySelectorAll(".float-contact__btn.is-open").forEach((b) => b.classList.remove("is-open"));
          }
        },
        true
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
