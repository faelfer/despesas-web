import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  CategoriaResponse,
  DespesaRequest,
  DespesaResponse,
  ItemDespesaRequest,
  ItemResponse
} from '../../core/models/api.models';
import { CategoriasService } from '../categorias/categorias.service';
import { ItensService } from '../itens/itens.service';
import { DespesasService } from './despesas.service';

@Component({
  selector: 'app-despesas-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './despesas-page.component.html',
  styleUrl: './despesas-page.component.scss'
})
export class DespesasPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  despesas: DespesaResponse[] = [];
  categorias: CategoriaResponse[] = [];
  itensCatalogo: ItemResponse[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  totalItems = 0;
  editingId: string | null = null;

  readonly filterForm = this.fb.nonNullable.group({
    categoriaId: [''],
    valorMin: [null as number | null],
    valorMax: [null as number | null]
  });

  readonly form = this.fb.nonNullable.group({
    categoriaId: ['', Validators.required],
    itens: this.fb.array([])
  });

  constructor(
    private readonly despesasService: DespesasService,
    private readonly categoriasService: CategoriasService,
    private readonly itensService: ItensService
  ) {}

  ngOnInit(): void {
    this.loadReferences();
    this.loadDespesas();
  }

  get itensFormArray(): FormArray {
    return this.form.controls.itens;
  }

  loadReferences(): void {
    this.categoriasService.list('', 0, 100).subscribe({
      next: (response) => {
        this.categorias = response.items;
      }
    });

    this.itensService.list('', 0, 100).subscribe({
      next: (response) => {
        this.itensCatalogo = response.items;
      }
    });
  }

  loadDespesas(): void {
    this.loading = true;
    const filters = this.filterForm.getRawValue();

    this.despesasService
      .list({
        categoriaId: filters.categoriaId || undefined,
        valorMin: filters.valorMin,
        valorMax: filters.valorMax,
        page: 0,
        pageSize: 20
      })
      .subscribe({
        next: (response) => {
          this.despesas = response.items;
          this.totalItems = response.totalItems;
          this.loading = false;
        },
        error: (error) => {
          this.errorMessage = error?.error?.message ?? 'Falha ao carregar despesas';
          this.loading = false;
        }
      });
  }

  addItemLine(): void {
    const group = this.fb.nonNullable.group({
      itemId: ['', Validators.required],
      unidades: [1, [Validators.required, Validators.min(1)]],
      valorPorUnidade: [0, [Validators.required, Validators.min(0.01)]]
    });
    this.itensFormArray.push(group);
  }

  removeItemLine(index: number): void {
    this.itensFormArray.removeAt(index);
  }

  submit(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const rawPayload = this.form.getRawValue();
    const payload: DespesaRequest = {
      categoriaId: rawPayload.categoriaId,
      itens: (rawPayload.itens as ItemDespesaRequest[]) ?? []
    };
    const request$ = this.editingId
      ? this.despesasService.update(this.editingId, payload)
      : this.despesasService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.resetForm();
        this.loadDespesas();
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Falha ao salvar despesa';
        this.saving = false;
      }
    });
  }

  edit(despesa: DespesaResponse): void {
    this.editingId = despesa.id;
    this.itensFormArray.clear();

    for (const item of despesa.itens) {
      const group = this.fb.nonNullable.group({
        itemId: [item.item.id, Validators.required],
        unidades: [item.unidades, [Validators.required, Validators.min(1)]],
        valorPorUnidade: [item.valorPorUnidade, [Validators.required, Validators.min(0.01)]]
      });
      this.itensFormArray.push(group);
    }

    this.form.patchValue({ categoriaId: despesa.categoria.id });
  }

  remove(id: string): void {
    if (!confirm('Deseja excluir esta despesa?')) {
      return;
    }

    this.despesasService.delete(id).subscribe({
      next: () => this.loadDespesas(),
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Falha ao excluir despesa';
      }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.itensFormArray.clear();
    this.form.reset({ categoriaId: '', itens: [] });
  }
}
