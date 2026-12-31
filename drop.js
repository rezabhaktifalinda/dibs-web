/* Dibs drop timer: the next-drop countdown, list early access and live / all-claimed states.

   EDIT THIS FOR EACH DROP (all times are Bali time, WITA):
     name      what is dropping, as it should read on the site
     date      the drop day, YYYY-MM-DD. It goes live for the list at 10:51 and for everyone at 11:11
     claimUrl  where people call dibs (the form or checkout link)
     claimed   set to true as soon as they're all gone
     next      optional: when the next drop is, e.g. 'Thursday 11:11'
     club      optional: shown top-left on the front page card, e.g. 'Mosey Club'
     title     optional: line on the card under the photo label
     image     optional: photo for the front page card
     place     optional: short line under the name on the front page card
     closes    optional: ISO date-time after which the drop shows as closed

   Set DIBS_DROP to null when no drop is scheduled.
   List members get a link with ?k=LIST_KEY (e.g. wearedibs.com/drops?k=calldibs) so they can claim from 10:51.

   To check how each state looks (phone or Mac), add one of these to the address:
     ?preview=countdown   ?preview=list   ?preview=live   ?preview=claimed
*/
window.DIBS_DROP = null;   // no drop scheduled

/* Copy this for the next drop (this was drop 002, ended 13 Dec 2026):
window.DIBS_DROP = {
  name: 'Sidequest 01',
  date: '2026-12-06',
  claimUrl: '/drops/sidequest-01',
  club: 'With Mosey Club',
  title: 'A slow Sunday in Ubud',
  image: '/sidequest-01/tile.webp',
  place: 'Kula Mani · Sun 13 Dec',
  closes: '2026-12-12T23:59:59+08:00',
  claimed: false
};
*/
window.DIBS_LIST_KEY = 'calldibs';

(function(){
  var OFFSET = 8 * 3600e3;               // WITA is UTC+8, no daylight saving
  var LIST_EARLY = 20 * 60e3;            // list gets in 20 minutes early (10:51)
  var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  var params = new URLSearchParams(location.search);
  var preview = params.get('preview');
  var isList = params.get('k') === window.DIBS_LIST_KEY;

  function dropTime(date){ // 11:11 WITA on that day, as a UTC timestamp
    var p = date.split('-').map(Number);
    return Date.UTC(p[0], p[1]-1, p[2], 11, 11) - OFFSET;
  }
  function dayLabel(t){
    var d = new Date(t + OFFSET);
    return DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
  }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function parts(ms){
    var s = Math.max(0, Math.floor(ms / 1000));
    return {d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60};
  }

  // Preview: a sample drop placed so the chosen state shows now
  var drop = window.DIBS_DROP, now = Date.now, shift = 0;
  if (preview){
    var base = Date.now();
    var targets = {countdown: 2*86400e3 + 5*3600e3 + 23*60e3, list: 12*60e3 + 40e3, live: -5*60e3, claimed: -30*60e3};
    if (!(preview in targets)) preview = 'countdown';
    var t11 = base + targets[preview];
    var d = new Date(t11 + OFFSET);
    drop = {
      name: (drop && drop.name) || 'A table worth calling',
      date: d.getUTCFullYear() + '-' + pad(d.getUTCMonth()+1) + '-' + pad(d.getUTCDate()),
      claimUrl: (drop && drop.claimUrl) || '#',
      claimed: preview === 'claimed',
      next: (drop && drop.next) || 'Thursday 11:11',
      club: drop && drop.club, title: drop && drop.title, image: drop && drop.image, place: drop && drop.place
    };
    shift = dropTime(drop.date) - t11;  // keep the sample exactly where we placed it
    if (preview === 'list') isList = false;
    now = function(){ return Date.now() + shift; };
  }

  function state(){
    if (!drop) return {kind: 'none'};
    var open = dropTime(drop.date), listOpen = open - LIST_EARLY, t = now();
    if (drop.claimed) return {kind: 'claimed'};
    if (drop.closes && t > Date.parse(drop.closes)) return {kind: 'closed'};
    if (t < listOpen) return {kind: 'countdown', to: isList ? listOpen : open, open: open};
    if (t < open) return isList ? {kind: 'live', open: open} : {kind: 'list', to: open, open: open};
    return {kind: 'live', open: open};
  }

  window.DibsDrop = {drop: function(){ return drop; }, state: state, now: function(){ return now(); }, parts: parts, pad: pad, dayLabel: dayLabel, isList: function(){ return isList; }};
})();
