/* ==========================================================================
   Sebastian ID Care — site settings
   Change a value here and every matching button, link and number on the
   site updates. The HTML also holds the current values, so the site still
   works (and search engines still read it) if this file fails to load.
   ========================================================================== */
window.SIC_CONFIG = {
  /* Main office line. When the new GHL number is live, change both lines. */
  phone: "(772) 388-9155",
  phoneHref: "+17723889155",

  /* Optional second number (e.g. the GHL texting number). Leave "" to hide. */
  textPhone: "",
  textPhoneHref: "",

  fax: "(772) 388-9154",

  /* Online booking (Tebra). */
  bookingUrl: "https://d2oe0ra32qx05a.cloudfront.net/?practiceKey=k_1_46402",

  /* Live reviews page (Tebra). */
  reviewsUrl: "https://www.tebra.com/care/provider/aisha-thomas-md-1619153541#reviews",

  /* GHL Inbound Webhook URL from the "Website Appointment Request" workflow
     in the Sebastian ID Care sub-account. Leave "" until it exists. */
  webhookUrl: "",

  /* New Patient Registration Packet. Use the GHL form/survey link, or a PDF
     in assets/docs/. Leave "" to send people to the request form instead. */
  packetUrl: "",

  socials: {
    facebook: "https://www.facebook.com/people/Sebastian-ID-Care/100064836707079/",
    instagram: "https://www.instagram.com/sebastianidcare/",
    youtube: "https://www.youtube.com/@adminsebastianidcare6443"
  },

  mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=7955+Bay+St+Suite+2+Sebastian+FL+32958"
};
