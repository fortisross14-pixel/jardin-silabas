# Sílabas Mágicas 🌸

Juego para aprender a leer **acompañada**: ella lee en voz alta, el adulto está al lado y marca cómo ha ido.

**Jugar:** https://fortisross14-pixel.github.io/jardin-silabas/

## Cómo usarlo

1. Al abrir, un adulto resuelve una suma (se puede quitar en ⚙️ Adulto).
2. En **⚙️ Adulto**, marca las letras que ya conoce (empieza con M, P, L, S).
3. Entra en **📚 Leemos juntos**: sílabas, palabras o frases hechas solo con esas letras.
4. Después de cada una, pulsa **✅ Sola** o **🤝 Con ayuda**. Lo que cuesta sale más a menudo.
5. Cuando lo lea bien, añade una letra nueva.

En la tablet o el móvil: «Añadir a pantalla de inicio» y funciona también sin internet.

## Para quien toque el código

```bash
npm install
npm run dev     # servidor local
npm test        # pruebas (separación silábica, datos, voz)
npm run build   # genera dist/
```

Cada cambio en `main` se publica solo en GitHub Pages (`.github/workflows/deploy.yml`).
Vite + JavaScript sin framework + Tailwind 4. El progreso se guarda en el navegador (localStorage).
