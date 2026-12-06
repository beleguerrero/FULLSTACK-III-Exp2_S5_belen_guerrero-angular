import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ForoService } from '../../services/foro-service';
import { CategoriaModel, ForoModel } from '../../models/foro.model';

@Component({
  selector: 'app-mdl-nuevo-foro',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './mdl-nuevo-foro.html',
  styleUrl: './mdl-nuevo-foro.css',
})
export class MdlNuevoForo {

  @Input() foroEditar: ForoModel | null = null;

  @Output() publicado = new EventEmitter<void>();
  @Output() actualizado = new EventEmitter<void>();

  titulo = '';
  contenido = '';
  categoriaId: number | null = null;
  estadoId = 1;
  categorias: CategoriaModel[] = [];


  guardando = false;
  error = '';

  constructor(
    private foroService: ForoService,
  ) {
    this.cargarCategorias();
  }


  prepararEdicion(foro: ForoModel): void {
    this.foroEditar = foro;

    this.titulo = foro.titulo;
    this.contenido = foro.contenido;
    const categoriaEncontrada = this.categorias.find(categoria => categoria.nombre === foro.categoria);
    this.categoriaId = categoriaEncontrada?.id ?? null;

    this.error = '';
  }

  
  guardarNuevoForo(): void {
    if(
      !this.titulo.trim() ||
      !this.contenido.trim() ||
      this.categoriaId === null
    ) {
      this.error = 'Completa todos los campos.';
      return;
    }

    this.guardando = true;
    this.error = '';

    const datos = {
      titulo: this.titulo.trim(),
      contenido: this.contenido.trim(),
      estadoId: this.estadoId,
      categoriaId: this.categoriaId
    };

    const peticion = this.foroEditar ? this.foroService.setForo(this.foroEditar.id, datos) : this.foroService.doForo(datos);

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        
        if (this.foroEditar) {
          this.actualizado.emit();
        } else {
          this.publicado.emit();
        }

        this.limpiarFormulario();

        const modal = document.getElementById('mdlNuevoForo');
        if(modal) {
          const bootstrapModal = (window as any).bootstrap.Modal.getInstance(modal);
          bootstrapModal?.hide();
        }

      },

      error: (err) => {
        this.guardando = false;
        this.error = err.error?.message || 'No fue posible publicar el tema.';
      }
    });
  }

  limpiarFormulario(): void {
    this.titulo = '';
    this.contenido = '';
    this.categoriaId = null;
    this.estadoId = 1;
    this.foroEditar = null;
    this.error = '';
  }



  cargarCategorias(): void {
    this.foroService.getCategorias().subscribe({
      next: (data) => {
        this.categorias = data;
      },
      error: (err) => {
        console.error('Error al cargar categorías:', err);
        this.error = 'Error al cargar categorías.';
      }
    });
  }


}
