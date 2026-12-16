/**
 * HighUp theme: interactions and motion.
 * Motion (GSAP + ScrollTrigger + Lenis) is skipped in the Elementor editor, for visitors who prefer
 * reduced motion, and when switched off in Customizer. Interactive widgets always work.
 */
( function () {
	'use strict';

	var doc = document.documentElement;
	var body = document.body;
	var cfg = window.HighUpTheme || { motion: true, smoothScroll: true };
	var $ = function ( s, c ) { return ( c || document ).querySelector( s ); };
	var $$ = function ( s, c ) { return Array.prototype.slice.call( ( c || document ).querySelectorAll( s ) ); };

	var inEditor = body.classList.contains( 'elementor-editor-active' ) || body.classList.contains( 'hu-editor' );
	var reduced = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var motion = !! ( cfg.motion && ! inEditor && ! reduced && window.gsap && window.ScrollTrigger );

	clearTimeout( window.__huT );
	if ( ! motion ) { doc.classList.add( 'hu-no-motion' ); }

	/* Loading screen (inc/loader.php): hold every intro animation until it has lifted, so the page animates in on screen */
	if ( motion && doc.classList.contains( 'hu-loading' ) ) {
		var resumeIntro = function () { window.gsap.globalTimeline.resume(); };
		window.gsap.globalTimeline.pause();
		document.addEventListener( 'hu:loaded', resumeIntro, { once: true } );
		setTimeout( resumeIntro, 7000 );
	}

	var lenis = null;
	var menuOpen = false;

	/* ---------- Header (always) ---------- */
	var header = $( '#hu-header' );
	var lastY = window.scrollY || 0;
	function onScroll() {
		var y = window.scrollY || window.pageYOffset;
		if ( header ) {
			header.classList.toggle( 'is-solid', y > 60 );
			/* Menu bar stays fixed at the top at all times (no hide-on-scroll). */
			header.classList.remove( 'is-hidden' );
		}
		lastY = y;
	}
	window.addEventListener( 'scroll', onScroll, { passive: true } );
	onScroll();
	if ( header && ! motion ) { header.classList.add( 'is-in' ); }

	/* ---------- Mobile menu (always) ---------- */
	var burger = $( '#hu-burger' );
	function setMenu( open ) {
		menuOpen = open;
		body.classList.toggle( 'hu-menu-open', open );
		if ( burger ) { burger.setAttribute( 'aria-expanded', open ? 'true' : 'false' ); }
		if ( lenis ) { open ? lenis.stop() : lenis.start(); }
		body.style.overflow = ( open && ! lenis ) ? 'hidden' : '';
	}
	if ( burger ) {
		burger.addEventListener( 'click', function () { setMenu( ! menuOpen ); } );
		document.addEventListener( 'keydown', function ( e ) { if ( e.key === 'Escape' && menuOpen ) { setMenu( false ); burger.focus(); } } );
		$$( '#hu-nav a' ).forEach( function ( a ) { a.addEventListener( 'click', function () { setMenu( false ); } ); } );
		// Dropdown menu: a tap outside the panel closes it.
		document.addEventListener( 'click', function ( e ) { if ( menuOpen && ! e.target.closest( '#hu-nav' ) && ! e.target.closest( '#hu-burger' ) ) { setMenu( false ); } } );
	}

	/* ---------- Interactive widgets (always, delegated so they survive Elementor re-renders) ---------- */
	function activate( list, item, cls ) {
		$$( '.' + cls, list ).forEach( function ( el ) { el.classList.remove( cls ); } );
		item.classList.add( cls );
	}

	// Services: hover/focus/scroll shows the matching image on the sticky stage.
	function setService( li ) {
		if ( ! li ) { return; }
		activate( li.parentNode, li, 'is-active' );
		var wrap = li.closest( '.hu-services-wrap' ), i = li.getAttribute( 'data-i' );
		$$( '.hu-services__sim', wrap ).forEach( function ( s ) { s.classList.toggle( 'is-active', s.getAttribute( 'data-i' ) === i ); } );
	}
	document.addEventListener( 'mouseover', function ( e ) {
		var li = e.target.closest && e.target.closest( '[data-hu-services] .hu-services__item' );
		if ( li && ! li.classList.contains( 'is-active' ) ) { setService( li ); }
	} );
	document.addEventListener( 'focusin', function ( e ) {
		setService( e.target.closest && e.target.closest( '[data-hu-services] .hu-services__item' ) );
	} );

	// Projects: the arrow badge follows the pointer inside the image.
	document.addEventListener( 'mousemove', function ( e ) {
		var m = e.target.closest && e.target.closest( '.hu-project__media' );
		if ( ! m ) { return; }
		var c = $( '.hu-project__cursor', m ), r = m.getBoundingClientRect();
		if ( c ) { c.style.setProperty( '--cx', ( e.clientX - r.left ) + 'px' ); c.style.setProperty( '--cy', ( e.clientY - r.top ) + 'px' ); }
	} );

	// Process: steps drive the blueprint zones.
	function setProcess( root, step ) {
		if ( ! step ) { return; }
		activate( step.parentNode, step, 'is-active' );
		var zone = step.getAttribute( 'data-zone' );
		$$( '.bp-zone', root ).forEach( function ( z ) { z.classList.toggle( 'is-active', z.getAttribute( 'data-zone' ) === zone ); } );
	}
	function initProcessState() {
		$$( '[data-hu-process]' ).forEach( function ( root ) { setProcess( root, $( '.hu-step.is-active', root ) || $( '.hu-step', root ) ); } );
	}
	document.addEventListener( 'click', function ( e ) {
		var step = e.target.closest && e.target.closest( '.hu-step' );
		if ( step ) { setProcess( step.closest( '[data-hu-process]' ), step ); }
	} );
	document.addEventListener( 'mouseover', function ( e ) {
		var step = e.target.closest && e.target.closest( '.hu-step' );
		if ( step && ! step.classList.contains( 'is-active' ) ) { setProcess( step.closest( '[data-hu-process]' ), step ); }
	} );
	document.addEventListener( 'focusin', function ( e ) {
		var step = e.target.closest && e.target.closest( '.hu-step' );
		if ( step ) { setProcess( step.closest( '[data-hu-process]' ), step ); }
	} );
	initProcessState();

	// FAQ accordion (first answer open).
	function setFaq( item, open ) {
		var b = $( '.hu-faq__q', item );
		if ( ! b ) { return; }
		b.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
		item.classList.toggle( 'is-open', open );
	}
	$$( '[data-hu-faq]' ).forEach( function ( root ) { var first = $( '.hu-faq__item', root ); if ( first ) { setFaq( first, true ); } } );
	document.addEventListener( 'click', function ( e ) {
		var b = e.target.closest && e.target.closest( '.hu-faq__q' );
		if ( ! b ) { return; }
		var item = b.closest( '.hu-faq__item' );
		setFaq( item, b.getAttribute( 'aria-expanded' ) !== 'true' );
	} );

	// Testimonials: arrow buttons.
	document.addEventListener( 'click', function ( e ) {
		var btn = e.target.closest && e.target.closest( '[data-hu-quotes] .hu-quotes__nav button' );
		if ( ! btn ) { return; }
		var track = $( '.hu-quotes', btn.closest( '[data-hu-quotes]' ) );
		var card = $( '.hu-quote', track );
		if ( track && card ) { track.scrollBy( { left: parseInt( btn.getAttribute( 'data-dir' ), 10 ) * ( card.offsetWidth + 24 ), behavior: 'smooth' } ); }
	} );

	// Projects: category filter.
	document.addEventListener( 'click', function ( e ) {
		var btn = e.target.closest && e.target.closest( '[data-hu-filter] button' );
		if ( ! btn ) { return; }
		var wrap = btn.closest( '.hu-projectsw' );
		var term = btn.getAttribute( 'data-term' );
		activate( btn.closest( 'ul' ), btn, 'is-on' );
		$$( 'button', btn.closest( 'ul' ) ).forEach( function ( b ) { b.setAttribute( 'aria-pressed', b === btn ? 'true' : 'false' ); } );
		$$( '.hu-project', wrap ).forEach( function ( card ) {
			var terms = ( card.getAttribute( 'data-terms' ) || '' ).split( ',' );
			card.classList.toggle( 'is-hidden', term !== '*' && terms.indexOf( term ) === -1 );
		} );
		if ( motion ) { window.ScrollTrigger.refresh(); }
	} );

	// Counters: static fallback is already in the markup.
	function countTo( el ) {
		var end = parseFloat( el.getAttribute( 'data-hu-count' ) );
		if ( isNaN( end ) ) { return; }
		var o = { v: 0 };
		window.gsap.to( o, { v: end, duration: 2, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round( o.v ); } } );
	}

	// Contact form: send without reloading (falls back to a normal post if JavaScript is off).
	document.addEventListener( 'submit', function ( e ) {
		var f = e.target.closest && e.target.closest( '[data-hu-form]' );
		if ( ! f || ! window.fetch || ! window.FormData ) { return; }
		e.preventDefault();
		var msg = $( '.hu-form__msg', f ), btn = $( 'button[type="submit"]', f );
		if ( ! f.checkValidity() ) { f.reportValidity(); return; }
		btn.disabled = true; msg.className = 'hu-form__msg'; msg.textContent = '…';
		// getAttribute: the hidden field named "action" shadows form.action
		fetch( f.getAttribute( 'action' ), { method: 'POST', body: new FormData( f ), headers: { Accept: 'application/json' }, credentials: 'same-origin' } )
			.then( function ( r ) { return r.json(); } )
			.then( function ( j ) {
				msg.className = 'hu-form__msg ' + ( j.success ? 'is-ok' : 'is-err' );
				msg.textContent = ( j.data && j.data.message ) || '';
				if ( j.success ) { f.reset(); }
			} )
			.catch( function () { msg.className = 'hu-form__msg is-err'; msg.textContent = f.getAttribute( 'data-err' ); } )
			.then( function () { btn.disabled = false; } );
	} );

	if ( ! motion ) { return; }

	/* ======================================================================
	   MOTION
	   ====================================================================== */
	var gsap = window.gsap;
	var ScrollTrigger = window.ScrollTrigger;
	gsap.registerPlugin( ScrollTrigger );

	/* Smooth scroll */
	if ( cfg.smoothScroll && window.Lenis && ! window.matchMedia( '(pointer: coarse)' ).matches ) {
		lenis = new window.Lenis( { duration: 1.15, easing: function ( t ) { return Math.min( 1, 1.001 - Math.pow( 2, -10 * t ) ); } } );
		window.huLenis = lenis;
		lenis.on( 'scroll', ScrollTrigger.update );
		gsap.ticker.add( function ( t ) { lenis.raf( t * 1000 ); } );
		gsap.ticker.lagSmoothing( 0 );
		document.addEventListener( 'click', function ( e ) {
			var a = e.target.closest && e.target.closest( 'a[href^="#"]' );
			if ( ! a || a.getAttribute( 'href' ) === '#' ) { return; }
			var t = null; try { t = $( a.getAttribute( 'href' ) ); } catch ( err ) { return; }
			if ( t ) { e.preventDefault(); lenis.scrollTo( t, { offset: -80 } ); }
		} );
	}

	/* Section colour theming (violet / light bands), like North's data-bg */
	var themed = $$( '[class*="hu-theme-"], [data-hu-theme]' ).filter( function ( el ) { return el !== body; } );
	function themeOf( el ) {
		var m = el.className && String( el.className ).match( /hu-theme-(night|paper|gold|ink|forest|dark|light|violet)/ );
		return m ? m[ 1 ] : ( el.getAttribute( 'data-hu-theme' ) || 'night' );
	}
	function setTheme( t ) { if ( body.getAttribute( 'data-hu-theme' ) !== t ) { body.setAttribute( 'data-hu-theme', t ); } }
	themed.forEach( function ( el ) {
		var t = themeOf( el );
		ScrollTrigger.create( {
			trigger: el, start: 'top 55%', end: 'bottom 55%',
			onEnter: function () { setTheme( t ); },
			onEnterBack: function () { setTheme( t ); },
			onLeave: function () { setTheme( 'night' ); },
			onLeaveBack: function () { setTheme( 'night' ); }
		} );
	} );

	/* Split text: words in masks, staggered by line */
	function splitWords( el ) {
		if ( el.getAttribute( 'data-hu-done' ) ) { return $$( '.hu-word__in', el ); }
		el.setAttribute( 'data-hu-done', '1' );
		el.setAttribute( 'aria-label', el.textContent.replace( /\s+/g, ' ' ).trim() );
		( function walk( node ) {
			Array.prototype.slice.call( node.childNodes ).forEach( function ( n ) {
				if ( n.nodeType === 3 ) {
					var frag = document.createDocumentFragment();
					n.textContent.split( /(\s+)/ ).forEach( function ( tok ) {
						if ( ! tok ) { return; }
						if ( /^\s+$/.test( tok ) ) { frag.appendChild( document.createTextNode( tok ) ); return; }
						var o = document.createElement( 'span' ), i = document.createElement( 'span' );
						o.className = 'hu-word'; o.setAttribute( 'aria-hidden', 'true' );
						i.className = 'hu-word__in'; i.textContent = tok;
						o.appendChild( i ); frag.appendChild( o );
					} );
					node.replaceChild( frag, n );
				} else if ( n.nodeType === 1 && n.tagName !== 'BR' ) { walk( n ); }
			} );
		}( el ) );
		el.classList.add( 'is-split' );
		return $$( '.hu-word__in', el );
	}
	function lineDelays( words ) {
		var tops = [], idx = [];
		words.forEach( function ( w ) {
			var y = Math.round( w.parentNode.getBoundingClientRect().top );
			var i = tops.indexOf( y );
			if ( i === -1 ) { tops.push( y ); i = tops.length - 1; }
			idx.push( i );
		} );
		return idx;
	}
	/* Statement text that fills in word by word while scrolling */
	$$( '[data-hu-fill]' ).forEach( function ( el ) {
		var words = splitWords( el );
		words.forEach( function ( w ) { w.parentNode.classList.add( 'hu-word--fill' ); } );
		gsap.to( words, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true } } );
	} );

	$$( '[data-hu-split]' ).forEach( function ( el ) {
		if ( el.closest( '.hu-hero' ) ) { return; }
		var words = splitWords( el );
		var lines = lineDelays( words );
		gsap.set( words, { yPercent: 112 } );
		ScrollTrigger.create( {
			trigger: el, start: 'top 90%', once: true,
			onEnter: function () {
				gsap.to( words, { yPercent: 0, duration: 1.1, ease: 'expo.out', delay: 0.05, stagger: function ( i ) { return lines[ i ] * 0.12 + ( i % 7 ) * 0.012; } } );
			}
		} );
	} );

	/* Blueprint helpers */
	function prepDraw( svg ) {
		var paths = $$( '.bp-l', svg );
		gsap.set( paths, { strokeDasharray: 1, strokeDashoffset: 1 } );
		gsap.set( $$( '.bp-t', svg ), { opacity: 0 } );
		return paths;
	}
	function playDraw( svg, paths, delay ) {
		gsap.to( paths, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', delay: delay || 0, stagger: { each: 0.006, from: 'start' },
			onComplete: function () { gsap.set( paths, { clearProps: 'strokeDasharray,strokeDashoffset' } ); } } );
		gsap.to( $$( '.bp-t', svg ), { opacity: 0.8, duration: 1, delay: ( delay || 0 ) + 1, stagger: 0.04 } );
	}

	/* Header intro */
	if ( header ) { gsap.fromTo( header, { yPercent: -110 }, { yPercent: 0, duration: 0.9, delay: 0.2, ease: 'power2.out', onComplete: function () { header.classList.add( 'is-in' ); gsap.set( header, { clearProps: 'transform' } ); } } ); }

	/* Editorial hero: lines rise, photos open upwards, blueprint draws, giant word and photos drift on scroll */
	function editorialHero( hero ) {
		var lines = $$( '.hu-hl__in', hero ), eyebrow = $( '.hu-hero__eyebrow', hero ), foot = $$( '.hu-hero__foot > *', hero );
		var frames = $$( '.hu-hero__frame', hero ), imgs = $$( '.hu-hero__frame img', hero );
		var word = $( '.hu-hero__word', hero ), cap = $( '.hu-hero__caption', hero ), art = $( '.hu-hero__art', hero );
		var svg = art ? $( 'svg', art ) : null, paths = svg ? prepDraw( svg ) : [];
		var tl = gsap.timeline( { defaults: { ease: 'expo.out' } } );
		tl.to( lines, { y: 0, yPercent: 0, duration: 1.4, stagger: 0.12 }, 0.1 )
			.to( eyebrow, { opacity: 1, duration: 0.8 }, 0.3 )
			.fromTo( frames, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, stagger: 0.18, ease: 'expo.inOut' }, 0.2 )
			.fromTo( imgs, { scale: 1.25 }, { scale: 1, duration: 2.2 }, 0.2 )
			.fromTo( foot, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 0.9 );
		if ( cap ) { tl.to( cap, { opacity: 1, duration: 1 }, 1.4 ); }
		if ( word ) { tl.fromTo( word, { opacity: 0, xPercent: -4 }, { opacity: 1, xPercent: 0, duration: 2.2 }, 0 ); }
		if ( svg ) { playDraw( svg, paths, 0.9 ); }
		var mm = gsap.matchMedia();
		mm.add( '(min-width: 1025px)', function () {
			var st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
			if ( frames[ 0 ] ) { gsap.to( frames[ 0 ], { yPercent: -5, ease: 'none', scrollTrigger: st } ); }
			if ( frames[ 1 ] ) { gsap.to( frames[ 1 ], { yPercent: -16, ease: 'none', scrollTrigger: st } ); }
			if ( art ) { gsap.to( art, { yPercent: -12, ease: 'none', scrollTrigger: st } ); }
			if ( word ) { gsap.to( word, { xPercent: -7, ease: 'none', scrollTrigger: st } ); }
		} );
	}

	/* Photo hero with glass panel: photo settles, headline rises, panel floats in */
	function panelHero( hero ) {
		var img = $( '.hu-hero__img', hero ), lines = $$( '.hu-hl__in', hero ), eyebrow = $( '.hu-hero__eyebrow', hero );
		var foot = $$( '.hu-hero__foot > *', hero ), panel = $( '.hu-hero__panel', hero ), rows = $$( '.hu-hero__rows li', hero );
		var tl = gsap.timeline( { defaults: { ease: 'expo.out' } } );
		if ( img ) { tl.fromTo( img, { scale: 1.14 }, { scale: 1, duration: 2.4 }, 0 ); }
		tl.to( lines, { y: 0, yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.2 )
			.to( eyebrow, { opacity: 1, duration: 0.8 }, 0.3 )
			.fromTo( foot, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.12 }, 0.9 );
		if ( panel ) { tl.to( panel, { opacity: 1, y: 0, duration: 1.2 }, 0.7 ); }
		if ( rows.length ) { tl.from( rows, { x: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, 1.1 ); }
		if ( img ) { gsap.to( img, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } } ); }
	}

	/* Centred hero: headline rises, text fades in, the big photo rises and settles, then grows slowly as you scroll */
	function appleHero( hero ) {
		var lines = $$( '.hu-hl__in', hero ), eyebrow = $( '.hu-hero__eyebrow', hero ), foot = $$( '.hu-hero__foot > *', hero );
		var shot = $( '.hu-hero__shot', hero ), img = $( '.hu-hero__shot img', hero );
		var tl = gsap.timeline( { defaults: { ease: 'expo.out' } } );
		tl.to( lines, { y: 0, yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.1 )
			.to( eyebrow, { opacity: 1, duration: 0.8 }, 0.2 )
			.fromTo( foot, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.12 }, 0.7 );
		if ( shot ) { tl.to( shot, { opacity: 1, y: 0, scale: 1, duration: 1.6 }, 0.9 ); }
		if ( img && shot ) {
			gsap.fromTo( img, { scale: 1 }, { scale: 1.1, ease: 'none', scrollTrigger: { trigger: shot, start: 'top 85%', end: 'bottom top', scrub: true } } );
		}
	}

	function cinemaHero( hero ) {
		var lines = $$( '.hu-hl__in', hero ), eyebrow = $( '.hu-hero__eyebrow', hero ), foot = $$( '.hu-hero__foot > *', hero );
		var photo = $( '.hu-hero__photo', hero ), img = $( '.hu-hero__photo img', hero ), ring = $( '.hu-hero__ring', hero );
		var trust = $( '.hu-hero__trust', hero ), hint = $( '.hu-hero__scrollhint', hero );
		var rocket = $( '.hu-hero__rocket', hero ), rimg = $( '.hu-hero__rocket img', hero );
		var tl = gsap.timeline( { defaults: { ease: 'expo.out' } } );
		if ( rocket ) {
			tl.fromTo( rocket, { opacity: 0, y: 70, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 1.8 }, 0.1 );
			if ( rimg ) { gsap.to( rimg, { y: -16, rotation: 1.2, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 } ); }
		}
		if ( photo ) { tl.to( photo, { opacity: 1, duration: 1.8, ease: 'power2.out' }, 0 ); }
		if ( img ) { tl.fromTo( img, { scale: 1.14 }, { scale: 1.02, duration: 2.6 }, 0 ); }
		if ( ring ) { tl.fromTo( ring, { opacity: 0, rotation: -42 }, { opacity: 1, rotation: -18, duration: 2.4 }, 0.15 ); }
		tl.to( lines, { y: 0, yPercent: 0, duration: 1.3, stagger: 0.14 }, 0.25 )
			.to( eyebrow, { opacity: 1, duration: 0.8 }, 0.3 )
			.fromTo( foot, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.12 }, 0.8 );
		if ( trust ) { tl.fromTo( trust, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 1.2 ); }
		if ( hint ) { tl.fromTo( hint, { opacity: 0 }, { opacity: 1, duration: 1 }, 1.4 ); }
		if ( img ) {
			gsap.to( img, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } } );
		}
	}

	/* Hero */
	$$( '[data-hu-hero]' ).forEach( function ( hero ) {
		if ( hero.classList.contains( 'hu-hero--editorial' ) ) { editorialHero( hero ); return; }
		if ( hero.classList.contains( 'hu-hero--panel' ) ) { panelHero( hero ); return; }
		if ( hero.classList.contains( 'hu-hero--apple' ) ) { appleHero( hero ); return; }
		if ( hero.classList.contains( 'hu-hero--cinema' ) ) { cinemaHero( hero ); return; }
		var bg = $( '.hu-hero__bg', hero ), img = $( '.hu-hero__img', hero ), art = $( '.hu-hero__art', hero );
		var lines = $$( '.hu-hl__in', hero ), eyebrow = $( '.hu-hero__eyebrow', hero );
		var foot = $$( '.hu-hero__foot > *', hero ), extras = $$( '.hu-hero__caption, .hu-hero__scroll', hero );
		var svg = art ? ( $( '.hu-hero__art-float svg', art ) || $( 'svg', art ) ) : null;
		var paths = svg ? prepDraw( svg ) : [];

		var tl = gsap.timeline( { defaults: { ease: 'expo.out' } } );
		tl.fromTo( bg, { clipPath: 'inset(9% 7% 9% 7% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.6, ease: 'expo.inOut' }, 0 )
			.fromTo( img, { scale: 1.18 }, { scale: 1, duration: 2.2 }, 0 )
			.to( lines, { y: 0, yPercent: 0, duration: 1.3, stagger: 0.14 }, 0.5 )
			.to( eyebrow, { opacity: 1, duration: 0.8 }, 0.9 )
			.fromTo( foot, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.12 }, 1.2 )
			.to( extras, { opacity: 0.9, duration: 1 }, 1.5 );
		if ( svg ) { playDraw( svg, paths, 0.5 ); }
		gsap.set( [ eyebrow, foot ], { willChange: 'transform,opacity' } );

		/* Background depth: pause the ambient loops when the hero is off screen; gentle pointer parallax on fine pointers */
		if ( window.IntersectionObserver ) {
			new IntersectionObserver( function ( e ) { hero.classList.toggle( 'is-offscreen', ! e[ 0 ].isIntersecting ); }, { threshold: 0 } ).observe( hero );
		}
		if ( art && window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches ) {
			var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
			var step = function () {
				raf = 0;
				cx += ( tx - cx ) * 0.07; cy += ( ty - cy ) * 0.07;
				art.style.setProperty( '--hu-px', cx.toFixed(3) ); art.style.setProperty( '--hu-py', cy.toFixed(3) );
				if ( Math.abs( tx - cx ) > 0.002 || Math.abs( ty - cy ) > 0.002 ) { raf = requestAnimationFrame( step ); }
			};
			var kick = function () { if ( ! raf ) { raf = requestAnimationFrame( step ); } };
			hero.addEventListener( 'pointermove', function ( e ) {
				var r = hero.getBoundingClientRect();
				tx = ( e.clientX - r.left ) / r.width - 0.5; ty = ( e.clientY - r.top ) / r.height - 0.5; kick();
			}, { passive: true } );
			hero.addEventListener( 'pointerleave', function () { tx = 0; ty = 0; kick(); } );
		}

		var mm = gsap.matchMedia();
		mm.add( '(min-width: 1025px)', function () {
			var pin = hero.getAttribute( 'data-hu-pin' ) === 'yes';
			var reticle = $( '.hu-reticle', hero );
			var hls = $$( '.hu-hl', hero );
			var scrub = gsap.timeline( { defaults: { ease: 'none' } } );
			scrub.to( img, { scale: 1.3, yPercent: 3 }, 0 );
			if ( art ) { scrub.to( art, { scale: 1.18, yPercent: -8, opacity: 0.18 }, 0 ); }
			// headline lines pull apart left / right
			hls.forEach( function ( l, i ) { scrub.to( l, { xPercent: ( i % 2 ? 1 : -1 ) * ( 10 + i * 4 ), opacity: 0.1 }, 0.15 ); } );
			scrub.to( [ $( '.hu-hero__foot', hero ), $( '.hu-hero__eyebrow', hero ) ], { y: -40, opacity: 0 }, 0 );
			// the corner-bracket frame opens out to the screen edges
			if ( reticle ) {
				gsap.set( reticle, { xPercent: -50, yPercent: -50 } );
				scrub.to( reticle, { left: '50%', top: '50%', width: '90vw', height: '76vh', ease: 'power2.inOut' }, 0.1 );
			}
			ScrollTrigger.create( { trigger: hero, start: 'top top', end: pin ? '+=120%' : 'bottom top', pin: pin, scrub: 0.6, animation: scrub, anticipatePin: 1, refreshPriority: 10 } );
		} );
		mm.add( '(max-width: 1024px)', function () {
			gsap.to( img, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } } );
		} );
	} );

	/* Parallax images */
	$$( '[data-hu-parallax]' ).forEach( function ( img ) {
		if ( img.closest( '[data-hu-hero]' ) ) { return; }
		var host = img.parentNode;
		gsap.fromTo( img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: true } } );
	} );

	/* Image wipes (window opens as it enters) */
	$$( '.hu-hero-img, .hu-projects--cinematic .hu-project:first-child .hu-project__media' ).forEach( function ( el ) {
		gsap.fromTo( el, { clipPath: 'inset(7% 5% 7% 5% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 45%', scrub: true } } );
	} );

	/* Generic reveals + cards (staggered by row) */
	[ '[data-hu-reveal]', '[data-hu-card]' ].forEach( function ( sel ) {
		var els = $$( sel );
		if ( ! els.length ) { return; }
		gsap.set( els, { y: 48, opacity: 0 } );
		ScrollTrigger.batch( els, {
			start: 'top 92%', once: true,
			onEnter: function ( batch ) { gsap.to( batch, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: 0.12, overwrite: true } ); }
		} );
	} );

	/* Counters */
	$$( '[data-hu-count]' ).forEach( function ( el ) {
		var end = el.getAttribute( 'data-hu-count' );
		el.textContent = '0';
		ScrollTrigger.create( { trigger: el, start: 'top 90%', once: true, onEnter: function () { countTo( el ); } } );
		el.setAttribute( 'data-hu-end', end );
	} );

	/* Process: blueprint draws once, then steps follow scroll */
	$$( '[data-hu-process]' ).forEach( function ( root ) {
		var svg = $( '.hu-process__art svg', root );
		var steps = $$( '.hu-step', root );
		if ( svg ) {
			var paths = prepDraw( svg );
			ScrollTrigger.create( { trigger: root, start: 'top 70%', once: true, onEnter: function () { playDraw( svg, paths, 0 ); } } );
		}
		/* Timeline layout: the centre line fills with scroll, cards and dots switch on one by one, the blueprint follows */
		var tl = $( '.hu-tl', root );
		if ( tl ) {
			var items = $$( '.hu-tl__item', tl ), fill = $( '.hu-tl__fill', tl );
			var zoneOf = function ( item ) {
				var zone = item ? item.getAttribute( 'data-zone' ) : '1';
				$$( '.bp-zone', root ).forEach( function ( z ) { z.classList.toggle( 'is-active', z.getAttribute( 'data-zone' ) === zone ); } );
			};
			zoneOf( items[ 0 ] );
			if ( fill ) {
				gsap.fromTo( fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 } } );
			}
			items.forEach( function ( item, i ) {
				var card = $( '.hu-tl__card', item );
				var dx = item.classList.contains( 'is-left' ) ? -48 : 48;
				ScrollTrigger.create( {
					trigger: item, start: 'top 60%',
					onEnter: function () { item.classList.add( 'is-on' ); zoneOf( item ); },
					onLeaveBack: function () { item.classList.remove( 'is-on' ); zoneOf( items[ i - 1 ] || items[ 0 ] ); }
				} );
				if ( card ) {
					gsap.set( card, { opacity: 0, y: 56 } );
					var mmT = gsap.matchMedia();
					mmT.add( '(min-width: 821px)', function () { gsap.set( card, { x: dx } ); } );
					ScrollTrigger.create( { trigger: item, start: 'top 85%', once: true, onEnter: function () { gsap.to( card, { opacity: 1, x: 0, y: 0, duration: 1.1, ease: 'expo.out' } ); } } );
				}
			} );
		}
		if ( steps.length > 1 ) {
			var follow = function ( self ) {
				var i = Math.min( steps.length - 1, Math.floor( self.progress * steps.length ) );
				if ( ! steps[ i ].classList.contains( 'is-active' ) ) { setProcess( root, steps[ i ] ); }
			};
			var mmP = gsap.matchMedia();
			// desktop: the section pins and the steps advance as you scroll (like North's pinned accordion)
			mmP.add( '(min-width: 1025px)', function () {
				ScrollTrigger.create( { trigger: $( '.hu-process', root ), start: 'center center', end: '+=' + ( steps.length * 55 ) + '%', pin: true, scrub: true, onUpdate: follow, refreshPriority: 5 } );
			} );
			mmP.add( '(max-width: 1024px)', function () {
				ScrollTrigger.create( { trigger: root, start: 'top 55%', end: 'bottom 60%', onUpdate: follow } );
			} );
		}
	} );

	/* Services: scrolling past a row makes it the active one (desktop) */
	var mmS = gsap.matchMedia();
	mmS.add( '(min-width: 1025px)', function () {
		$$( '[data-hu-services] .hu-services__item' ).forEach( function ( li ) {
			ScrollTrigger.create( { trigger: li, start: 'top 58%', end: 'bottom 58%', onToggle: function ( self ) { if ( self.isActive ) { setService( li ); } } } );
		} );
	} );

	/* Footer wordmark: letters rise in one by one */
	var word = $( '.hu-footer__word' );
	if ( word ) {
		var letters = word.textContent.split( '' );
		word.textContent = '';
		letters.forEach( function ( ch ) {
			var outer = document.createElement( 'span' ), inner = document.createElement( 'span' );
			outer.className = 'hu-ch'; inner.className = 'hu-ch__in'; inner.textContent = ch;
			outer.appendChild( inner ); word.appendChild( outer );
		} );
		var chs = $$( '.hu-ch__in', word );
		gsap.set( chs, { yPercent: 110 } );
		ScrollTrigger.create( { trigger: word, start: 'top 98%', once: true, onEnter: function () { gsap.to( chs, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.07 } ); } } );
	}

	/* Ready: triggers are sorted so pin spacing above is always counted, then measured once everything has loaded */
	ScrollTrigger.sort();
	window.addEventListener( 'load', function () { ScrollTrigger.sort(); ScrollTrigger.refresh(); } );
	if ( document.fonts && document.fonts.ready ) { document.fonts.ready.then( function () { ScrollTrigger.refresh(); } ); }
}() );
