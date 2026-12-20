# Deseos en JSON

La lista se carga siempre desde `deseos.json`. Al guardar, `servidor.cjs` escribe el deseo en ese archivo. La lista se vuelve a leer al abrirla y después de guardar.

Para iniciar el servidor con Node.js desde esta carpeta

```powershell
node servidor.cjs
```

En el ordenador abre http://localhost:3000. En el iPhone, conectado a la misma red, abre la dirección IP local del ordenador seguida de `:3000`. El servidor debe seguir funcionando para guardar. Los dispositivos de esa red que accedan a la web pueden ver los deseos.

En GitHub Pages los archivos son de solo lectura. Allí se puede leer `deseos.json`, pero para guardar hay que alojar el servidor con almacenamiento persistente. La web desactiva el guardado cuando el servidor no está disponible.

Si quedan deseos de una versión anterior en el navegador de esta misma dirección, se importan al JSON al abrir la web con el servidor. Los deseos de otra dirección no se pueden importar automáticamente.
