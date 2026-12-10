---
layout: page
menu: false
date: "2026-12-09 10:00:00"
title: Za delovne organizacije
title_en: For organisations
description: Za delovne organizacije
permalink: /za-delovne-organizacije/
---

{%- comment -%}
»Za delovne organizacije«: the obrazec itself is on the catalog frontend (`/predlog`), which sends the
predlog to the upravljavci kataloga; this page only introduces it. Shown in the menu of the UM
CMS_KIM catalog only (`only_um_microcredentials` in _config.yml).
{%- endcomment -%}
{% assign domain = site.data.catalog.catalogDomain %}
{% unless domain contains "://" %}
{% assign domain = "https://" | append: domain %}
{% endunless %}

<div class="contact-page organizations-page" markdown="0">
    <h2><span data-sl>Za delovne organizacije</span><span data-en>For organisations</span></h2>

    <p>
        <a href="https://moja.um.si/vsezivljenjsko-ucenje/organizacije/SitePages/informacije.aspx" target="_blank" rel="noopener noreferrer"><span data-sl>Pridobite več informacij o mikrodokazilih …</span><span data-en>Find out more about micro-credentials …</span></a>
    </p>

    <p>
        <span data-sl>V Katalogu ne najdete krajšega izobraževanja ali usposabljanja za pridobitev mikrodokazila, ki bi ustrezalo vašim potrebam? Sporočite nam, katera znanja ali spretnosti potrebujete in komu bi bilo izobraževanje namenjeno. Vaš predlog bomo pregledali in vas po potrebi kontaktirali za dodatne informacije in vas povezali s primerno fakulteto za nadaljnje usklajevanje vsebin izobraževanja.</span>
        <span data-en>Can't find short-term education or training to obtain a micro-credential in the Catalogue that meets your needs? Tell us which knowledge or skills you need and who the training would be intended for. We will review your proposal, contact you for further information if needed, and put you in touch with a suitable faculty to agree on the content of the training.</span>
    </p>

    <p class="organizations-page__action">
        <a class="organizations-page__button" data-pass-lang href="{{ domain }}/predlog"><span data-sl>Oddajte predlog za nove vsebine krajših izobraževanj in usposabljanj za pridobitev mikrodokazila*</span><span data-en>Submit a proposal for new short-term education and training to obtain a micro-credential*</span></a>
    </p>

    <p class="organizations-page__note">
        <span data-sl>*Oddaja predloga je nezavezujoča in ne zagotavlja priprave ali izvedbe predlaganega izobraževanja.</span>
        <span data-en>*Submitting a proposal is non-binding and does not guarantee that the proposed training will be prepared or delivered.</span>
    </p>
</div>
