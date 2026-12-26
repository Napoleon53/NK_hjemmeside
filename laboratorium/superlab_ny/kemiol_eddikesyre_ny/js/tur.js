/* tur.js - rundvisningens stop; teksterne staar i js/tekst.js */
/* Sikker vejledning vises lige efter vejledningen */
NK.TEKST.rundvisning.splice(2, 0, { sel: "#tilstand", titel: NK.TEKST.sikker.tur.titel, tekst: NK.TEKST.sikker.tur.tekst });
NK.Rundvisning.tur(NK.TEKST.rundvisning);
