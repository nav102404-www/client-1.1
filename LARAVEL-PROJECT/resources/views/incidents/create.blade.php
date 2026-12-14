@extends('layouts.app')

@section('title', 'New Blotter Record')
@section('topbar_title', 'New Blotter Intake')

@section('content')
    <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="{{ route('incidents.index') }}">Blotter Ledger</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">New Blotter Record</span>
    </nav>

    <div class="workspace-head">
        <div>
            <h1 class="editorial-title">Log Official Blotter Record</h1>
            <p class="editorial-sub">Complete case classification, encrypted resident details, and 4-step barangay location.</p>
        </div>
        <div class="workspace-head-actions">
            <a href="{{ route('incidents.index') }}" class="btn btn-secondary">&larr; Back to Ledger</a>
        </div>
    </div>

    <section class="ledger-panel panel-form">
        <form method="POST" action="{{ route('incidents.store') }}" novalidate data-prevent-double-submit>
            @csrf

            @include('incidents._form')

            <div class="form-actions">
                <a href="{{ route('incidents.index') }}" class="btn btn-secondary">Cancel</a>
                <button type="submit" class="btn btn-primary btn-lg">Save &amp; Encrypt Record</button>
            </div>
        </form>
    </section>
@endsection
