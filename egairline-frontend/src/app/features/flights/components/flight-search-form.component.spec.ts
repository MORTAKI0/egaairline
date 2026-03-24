import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { FlightSearchFormComponent } from './flight-search-form.component';

describe('FlightSearchFormComponent', () => {
  it('emits normalized search values on submit', () => {
    TestBed.configureTestingModule({
      imports: [FlightSearchFormComponent]
    });

    const fixture = TestBed.createComponent(FlightSearchFormComponent);
    const component = fixture.componentInstance;
    const emitted: unknown[] = [];

    component.search.subscribe((value) => emitted.push(value));
    component.searchForm.setValue({
      origin: ' casablanca ',
      destination: ' paris ',
      date: '2026-03-20'
    });

    component.submit();

    expect(emitted).toEqual([
      {
        origin: 'CASABLANCA',
        destination: 'PARIS',
        date: '2026-03-20'
      }
    ]);
  });

  it('clears the form and emits reset intent', () => {
    TestBed.configureTestingModule({
      imports: [FlightSearchFormComponent]
    });

    const fixture = TestBed.createComponent(FlightSearchFormComponent);
    const component = fixture.componentInstance;
    const clearSpy = vi.fn();

    component.clear.subscribe(clearSpy);
    component.searchForm.setValue({
      origin: 'CASABLANCA',
      destination: 'PARIS',
      date: '2026-03-20'
    });

    component.reset();

    expect(component.searchForm.getRawValue()).toEqual({
      origin: '',
      destination: '',
      date: ''
    });
    expect(clearSpy).toHaveBeenCalled();
  });
});
