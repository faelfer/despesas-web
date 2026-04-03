import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ItemResponse } from '../../core/models/api.models';
import { ItensService } from './itens.service';

@Component({
  selector: 'app-itens-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './itens-page.component.html',
  styleUrl: './itens-page.component.scss'
})
export class ItensPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  itens: ItemResponse[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  totalItems = 0;
  editingId: string | null = null;

  readonly filterForm = this.fb.nonNullable.group({
    nome: ['']
  });

  readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(255)]],
    descricao: ['', Validators.maxLength(500)],
    valor: [0, [Validators.required, Validators.min(0.01)]]
  });

  constructor(
    private readonly itensService: ItensService
  ) {}

  ngOnInit(): void {
    this.loadItens();
  }

  loadItens(): void {
    this.loading = true;
    const nome = this.filterForm.controls.nome.value;

    this.itensService.list(nome).subscribe({
      next: (response) => {
        this.itens = response.items;
        this.totalItems = response.totalItems;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Falha ao carregar itens';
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
      ? this.itensService.update(this.editingId, payload)
      : this.itensService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.resetForm();
        this.loadItens();
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Falha ao salvar item';
        this.saving = false;
      }
    });
  }

  edit(item: ItemResponse): void {
    this.editingId = item.id;
    this.form.patchValue({
      nome: item.nome,
      descricao: item.descricao ?? '',
      valor: item.valor
    });
  }

  remove(id: string): void {
    if (!confirm('Deseja excluir este item?')) {
      return;
    }

    this.itensService.delete(id).subscribe({
      next: () => this.loadItens(),
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Falha ao excluir item';
      }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form.reset({ nome: '', descricao: '', valor: 0 });
  }
}
