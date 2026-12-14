@extends('layouts.app')

@section('title', 'Edit Case ' . $incident->case_number)
@section('topbar_title', 'Edit Case ' . $incident->case_number)

@section('content')
    <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="{{ route('incidents.index') }}">Blotter Ledger</a>
        <span aria-hidden="true">/</span>
        <a href="{{ route('incidents.show', $incident) }}">{{ $incident->case_number }}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Edit</span>
    </nav>

    <div class="workspace-head">
        <div>
            <h1 class="editorial-title">Edit Blotter {{ $incident->case_number }}</h1>
            <p class="editorial-sub">Update classification, 4-step address, mediation schedule, or append encrypted narrative notes.</p>
        </div>
        <div class="workspace-head-actions">
            <a href="{{ route('incidents.show', $incident) }}" class="btn btn-secondary">&larr; Back to Case Sheet</a>
        </div>
    </div>

    <section class="ledger-panel panel-form">
        <form method="POST" action="{{ route('incidents.update', $incident) }}" novalidate data-prevent-double-submit>
            @csrf
            @method('PUT')

            @include('incidents._form')

            <div class="form-actions">
                <a href="{{ route('incidents.show', $incident) }}" class="btn btn-secondary">Cancel</a>
                <button type="submit" class="btn btn-primary btn-lg">Update &amp; Re-Sign Record</button>
            </div>
        </form>
    </section>
@endsection
