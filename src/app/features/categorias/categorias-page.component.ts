import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriaResponse } from '../../core/models/api.models';
import { CategoriasService } from './categorias.service';

@Component({
  selector: 'app-categorias-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './categorias-page.component.html',
  styleUrl: './categorias-page.component.scss'
})
export class CategoriasPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  categorias: CategoriaResponse[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  totalItems = 0;
  page = 0;
  pageSize = 20;
  editingId: string | null = null;

  readonly filterForm = this.fb.nonNullable.group({
    nome: ['']
  });

  readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    descricao: ['', Validators.maxLength(500)]
  });

  constructor(
    private readonly categoriasService: CategoriasService
  ) {}

  ngOnInit(): void {
    this.loadCategorias();
  }

  loadCategorias(): void {
    this.loading = true;
    this.errorMessage = '';

    const nome = this.filterForm.controls.nome.value;
    this.categoriasService.list(nome, this.page, this.pageSize).subscribe({
      next: (response) => {
        this.categorias = response.items;
        this.totalItems = response.totalItems;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Falha ao carregar categorias';
        this.loading = false;
      }
    });
  }

  submit(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const payload = this.form.getRawValue();
    const request$ = this.editingId
      ? this.categoriasService.update(this.editingId, payload)
      : this.categoriasService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.resetForm();
        this.loadCategorias();
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Falha ao salvar categoria';
        this.saving = false;
      }
    });
  }

  edit(categoria: CategoriaResponse): void {
    this.editingId = categoria.id;
    this.form.patchValue({
      nome: categoria.nome,
      descricao: categoria.descricao ?? ''
    });
  }

  remove(id: string): void {
    if (!confirm('Deseja excluir esta categoria?')) {
      return;
    }

    this.categoriasService.delete(id).subscribe({
      next: () => this.loadCategorias(),
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Falha ao excluir categoria';
      }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form.reset({ nome: '', descricao: '' });
  }
}
